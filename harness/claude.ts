//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Claude as a backend, through the Messages API: the conversation rendered as one request, and the response read
// back as one Reply. Its only tool is act, so all the model can do is play the room.
//
// Each request is rendered from the whole conversation, and an earlier turn is rendered exactly as it was sent
// before: the history only grows. Old views are cleared by the server (context editing) rather than cut out here,
// because editing earlier turns would invalidate the model's earlier thinking; only a request that would pass the
// API's limits on what one may carry is cleared here (LIMITS). Refusal fallbacks are left off on purpose: a run must be
// played by the model it names, never quietly finished by another.

import Anthropic from '@anthropic-ai/sdk';
import { ACT, FRAME } from './brief.ts';
import type { EFFORTS, Effort } from './models.ts';
import { CLEARING, budgetBack, waitForBudget, type Backend, type Reply, type Seen } from './players.ts';
import { imageType } from './room.ts';
import { site } from './site.ts';

// The action is free text, since camera turns carry their degrees; the harness checks it.
const TOOL: Anthropic.Beta.BetaTool = {
  name: ACT.name,
  description: ACT.description,
  strict: true,
  input_schema: {
    type: 'object',
    properties: { token: { type: 'string' } },
    required: ['token'],
    additionalProperties: false,
  },
};

// Clear old views as players.ts says (CLEARING): once the conversation passes 100k input tokens, keeping the last
// ten, and only in batches of at least 40k tokens, since each clear rewrites the cached conversation.
const CONTEXT: Anthropic.Beta.BetaContextManagementConfig = {
  edits: [{
    type: 'clear_tool_uses_20250919',
    trigger: { type: 'input_tokens', value: CLEARING.trigger },
    keep: { type: 'tool_uses', value: CLEARING.keep },
    clear_at_least: { type: 'input_tokens', value: CLEARING.atLeast },
  }],
};

// What one request may carry: the API refuses more than 600 images, and Vertex a body over 30 MB (the Anthropic API's
// limit is 32 MB, and Bedrock's, which says "Input is too long"). The server's clearing does not keep a request under
// them, since they are checked on the request as sent, before it clears anything: a long run would pass them, and its
// every request after would be refused. So a request that would pass either, kept a little short of them, is cleared
// here as the server would clear it, every result but the last ten, and stays cleared. The thinking of every turn after
// the first result cleared goes too: it was thought with that result as sent, and the API refuses (or drops) a thinking
// block whose conversation has changed before it. The model loses that thinking at each clear, and what it sees of the
// cleared results is the same, emptied, as the server had already emptied them. And the API refuses a prompt of more
// than 1M tokens, which the server's clearing does not keep a long run under either, since it empties results but keeps
// every turn's thinking. So a request after one that carried more than 900k tokens is cleared here too, the same way,
// which drops the thinking that made it so long.
export const LIMITS = { images: 580, bytes: 28_000_000, tokens: 900_000 };
// What an action's result says once it has been cleared here, as the Gemini and open model backends say it.
const CLEARED = 'Cleared to save space.';
// About the tokens a frame takes, by the API's rule for an image (its pixels over 750), for the record of a clear.
const FRAME_TOKENS = Math.round((FRAME.width * FRAME.height) / 750);

const calls = (content: Anthropic.Beta.BetaContentBlock[]) =>
  content.filter((b): b is Anthropic.Beta.BetaToolUseBlock => b.type === 'tool_use');
const thoughtless = (content: Anthropic.Beta.BetaContentBlock[]) =>
  content.filter((b) => b.type !== 'thinking' && b.type !== 'redacted_thinking');

// Too many requests (over a quota for the model), busy, or failing: sent again here rather than by the client, so the
// time spent waiting is known and is not counted as the model's (Reply.waited). After Retry-After where the answer
// gives one, else after 4 s, doubling, at most a minute, up to fifteen times, about ten minutes, longer than a quota's
// window. Not a spent budget, where the gateway tells one (Gateway.spent in site.ts), which is waited out apart, until
// its reset, without counting a try (players.ts, waitForBudget).
// A connection dropped partway through a streamed reply is sent again too: the stream wraps what the network
// said ("aborted" from node's http, "terminated" from fetch) in a plain AnthropicError, known by its message; the
// partial reply is charged but its usage never arrives, so the spend misses it, and its seconds count as waiting.
// So is an answer with nothing in it, a stream that ended before its message began or a request that sent no chunks at
// all, which a gateway may send in bursts.
// An error the API sends inside a stream it has begun has no status, only its type, which stands for the status it
// would have had: an overloaded API's 529, a failing one's 500, a timeout's 504 and a quota's 429 are sent again as
// those are (an overloaded one mid-stream ended a run once every few hours of Opus 5.5's time).
const RETRY = [429, 500, 502, 503, 504, 529];
const STREAMED: Record<string, number> = { rate_limit_error: 429, api_error: 500, timeout_error: 504, overloaded_error: 529 };
const statusOf = (e: InstanceType<typeof Anthropic.APIError>) => e.status ?? STREAMED[e.type ?? ''] ?? 0;
const DROPPED = /^(aborted|terminated|stream ended without producing a Message with role=assistant|request ended without sending any chunks)$/i;
const TRIES = 15;
const retryAfter = (e: InstanceType<typeof Anthropic.APIError>) => {
  const seconds = Number(e.headers?.get?.('retry-after'));
  return Number.isFinite(seconds) && seconds > 0 ? Math.min(seconds, 60) : undefined;
};

/** Where Claude's backend had got to after a reply (Reply.state): how many action results, from the first, it had
 * cleared itself, and the turns whose thinking went with them (LIMITS). */
export interface ClaudeState { results: number; unthoughtTurns: number[] }

/**
 * Where the clearing here had got to after a recorded conversation (LIMITS), for one that goes on from it
 * (quiz-after.ts), its replies to the last: every reply that cleared says how many more results it cleared
 * (Reply.cleared), in the request sent with the turns before it, and the thinking of every turn after the first result
 * it cleared went with them. For a play recorded before replies kept their state.
 */
export function clearingAfter({ replies }: { replies: { raw: unknown; cleared?: { results: number } }[] }): ClaudeState {
  const turnOfResult = replies.flatMap(({ raw }, turn) => calls((raw as Anthropic.Beta.BetaMessage).content).map(() => turn));
  let results = 0;
  const unthoughtTurns = new Set<number>();
  replies.forEach(({ cleared }, turn) => {
    if (!cleared?.results) return;
    for (let earlier = turnOfResult[results] + 1; earlier < turn; earlier++) unthoughtTurns.add(earlier);
    results += cleared.results;
  });
  return { results, unthoughtTurns: [...unthoughtTurns] };
}

export function claudeBackend({ model, effort, system, state }: { model: string; effort: Effort; system: string; state?: ClaudeState }): Backend {
  // Where the requests go, who is asking and the name the model is asked for by are the site's gateway's (site.ts).
  // The client is made afresh once if a request is refused, so that the gateway can sign in again.
  const connect = () => new Anthropic({ ...site.gateway.anthropic(), maxRetries: 0 });
  let client = connect();

  const request = {
    model: site.gateway.anthropicModel?.({ model }) ?? model,
    max_tokens: 64_000,
    betas: ['context-management-2025-06-27'],
    thinking: { type: 'adaptive', display: 'summarized' },
    // One of Claude's efforts: play.ts has checked it is one this model takes.
    output_config: { effort: effort as (typeof EFFORTS)[number] },
    context_management: CONTEXT,
    system,
    tools: [TOOL],
  } satisfies Omit<Anthropic.Beta.MessageCreateParamsStreaming, 'messages' | 'stream'>;
  const shown = (s: Seen): (Anthropic.Beta.BetaTextBlockParam | Anthropic.Beta.BetaImageBlockParam)[] => [
    { type: 'text', text: s.text },
    ...s.frames.map((f) => ({ type: 'image' as const, source: { type: 'base64' as const, media_type: imageType(f.image), data: f.image.toString('base64') } })),
  ];
  // How many action results, from the first, are cleared here, and the turns whose thinking went with them (LIMITS).
  let clearedResults = state?.results ?? 0;
  const unthoughtTurns = new Set<number>(state?.unthoughtTurns);
  const stateNow = (): ClaudeState => ({ results: clearedResults, unthoughtTurns: [...unthoughtTurns] });

  return {
    request,
    system,
    fork: () => claudeBackend({ model, effort, system, state: stateNow() }),
    async reply(log) {
      // The opening; then each reply as the API returned it, signatures included, and one result per call, in order.
      // A call the harness never played (it stopped mid-move, or the room was over) says so, and a result cleared here
      // keeps its place but says only that it was cleared.
      // What the harness said after the results (a memo ask), then a nudge (players.ts), follow them, as text.
      const nudged = (...said: (string | undefined)[]): Anthropic.Beta.BetaTextBlockParam[] =>
        said.filter((text): text is string => Boolean(text)).map((text) => ({ type: 'text', text }));
      const render = (): Anthropic.Beta.BetaMessageParam[] => {
        const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: 'user', content: [...shown(log.opening), ...nudged(log.openingNudge)] }];
        let resultIndex = 0;
        log.turns.forEach(({ reply, results, said, nudge }, turn) => {
          const { content } = reply.raw as Anthropic.Beta.BetaMessage;
          messages.push({ role: 'assistant', content: unthoughtTurns.has(turn) ? thoughtless(content) : content });
          messages.push({
            role: 'user',
            content: [
              ...calls(content).map((c, i): Anthropic.Beta.BetaToolResultBlockParam => resultIndex++ < clearedResults
                ? { type: 'tool_result', tool_use_id: c.id, content: CLEARED }
                : results[i]
                  ? { type: 'tool_result', tool_use_id: c.id, content: shown(results[i]), is_error: !results[i].frames.length }
                  : { type: 'tool_result', tool_use_id: c.id, content: 'Not played.', is_error: true }),
              ...nudged(said, nudge),
            ],
          });
        });
        return messages;
      };
      let messages = render();

      // A request that would carry more than the API takes is cleared first, every result but the last few, and the
      // thinking of every turn after the first result newly cleared with them (LIMITS).
      const imagesIn = (sent: Anthropic.Beta.BetaMessageParam[]) => sent.flatMap((m) => (typeof m.content === 'string' ? [] : m.content))
        .reduce((total, b) => total + (b.type === 'image' ? 1 : b.type === 'tool_result' && Array.isArray(b.content) ? b.content.filter((part) => part.type === 'image').length : 0), 0);
      const tooLarge = (sent: Anthropic.Beta.BetaMessageParam[]) =>
        imagesIn(sent) > LIMITS.images || Buffer.byteLength(JSON.stringify({ ...request, messages: sent })) > LIMITS.bytes;
      let clearing: Reply['cleared'];
      const lastUsage = log.turns.at(-1)?.reply.usage;
      const lastPrompt = lastUsage ? lastUsage.input + lastUsage.cacheRead + lastUsage.cacheWrite : 0;
      if (tooLarge(messages) || lastPrompt > LIMITS.tokens) {
        const turnOfResult = log.turns.flatMap(({ reply }, turn) => calls((reply.raw as Anthropic.Beta.BetaMessage).content).map(() => turn));
        const results = log.turns.flatMap(({ reply, results }) => calls((reply.raw as Anthropic.Beta.BetaMessage).content).map((_, i) => results[i]));
        const clearUpTo = Math.max(clearedResults, results.length - CLEARING.keep);
        if (clearUpTo > clearedResults) {
          for (let turn = turnOfResult[clearedResults] + 1; turn < log.turns.length; turn++) unthoughtTurns.add(turn);
          const frames = results.slice(clearedResults, clearUpTo).reduce((total, seen) => total + (seen?.frames.length ?? 0), 0);
          clearing = { results: clearUpTo - clearedResults, tokens: frames * FRAME_TOKENS };
          clearedResults = clearUpTo;
          messages = render();
        }
      }
      // Cache breakpoints on the last block of the two newest user messages, placed by hand rather than left to
      // top-level automatic caching, which goes uncached through a gateway; moving a breakpoint is not an edit
      // to the history.
      for (const m of messages.filter((m) => m.role === 'user').slice(-2)) {
        const content = m.content as { cache_control?: Anthropic.Beta.BetaCacheControlEphemeral }[];
        content[content.length - 1].cache_control = { type: 'ephemeral' };
      }

      const send = () => client.beta.messages.stream({ ...request, messages }).finalMessage();
      let waited = 0, renewed = false, response: Anthropic.Beta.BetaMessage | undefined, refusedSince: number | undefined;
      for (let attempt = 1; !response; attempt++) {
        const sent = Date.now();
        try {
          response = await send();
        } catch (e) {
          if (e instanceof Anthropic.AuthenticationError && !renewed) { renewed = true; client = connect(); attempt--; continue; }
          if (e instanceof Anthropic.APIError && site.gateway.spent?.({ message: e.message })) {
            refusedSince ??= Date.now();
            await waitForBudget({ message: e.message, resetsUtc: site.gateway.budgetResetsUtc, refusedSince });
            waited += (Date.now() - sent) / 1000;
            attempt--;
            continue;
          }
          const busy = e instanceof Anthropic.APIConnectionError
            || (e instanceof Anthropic.APIError && RETRY.includes(statusOf(e)) && !site.gateway.spent?.({ message: e.message }))
            || (e instanceof Anthropic.AnthropicError && !(e instanceof Anthropic.APIError) && DROPPED.test(e.message));
          if (!busy || attempt >= TRIES) throw e;
          const pause = (e instanceof Anthropic.APIError && retryAfter(e)) || Math.min(60, 4 * 2 ** (attempt - 1));
          await new Promise((wake) => setTimeout(wake, pause * 1000));
          waited += (Date.now() - sent) / 1000;
        }
      }
      if (refusedSince !== undefined) budgetBack();
      const u = response.usage;
      return {
        reasoning: response.content.flatMap((b) => (b.type === 'thinking' && b.thinking ? [b.thinking] : [])),
        text: response.content.flatMap((b) => (b.type === 'text' && b.text ? [b.text] : [])),
        actions: calls(response.content).map((c) => String((c.input as { token?: unknown }).token)),
        stop: response.stop_reason === 'refusal' ? 'refused' : response.stop_reason === 'max_tokens' ? 'cut-off' : undefined,
        usage: { input: u.input_tokens, output: u.output_tokens, cacheWrite: u.cache_creation_input_tokens ?? 0, cacheRead: u.cache_read_input_tokens ?? 0 },
        cleared: clearing,
        state: stateNow(),
        waited: waited || undefined,
        // Kept whole for the record (its stop reason, usage and any views the server cleared); its content is sent
        // back as the assistant turn.
        raw: response,
      };
    },
  };
}
