//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Open models as a backend, through the OpenAI Chat Completions API that vLLM serves (serve.ts), where the site's
// gateway says (site.ts): the conversation rendered as one request, and the response read back as one Reply. It plays
// the game Claude and Gemini play, told and shown the same (brief.ts) through the same act tool, so they can be
// compared.
//
// Each request is rendered from the whole conversation: each assistant message goes back exactly as it came, its
// reasoning with it, since the open models trained to keep their thinking across turns (Qwen3.8, Kimi K3) are given
// it back by their chat templates, and each action's frames go inside its tool message. The server clears nothing, so
// old frames are cleared here as the Gemini backend clears them (CLEARING in players.ts): in batches, and for good, so
// the cached conversation is rewritten only at each clear. With --old-frames keep, none are. Near the end of the
// model's context, the reasoning of every turn but the last few is left out too, in the same way (REASONING_KEPT), so
// that a long run plays on rather than ending cut off.

import { ACT } from './brief.ts';
import type { Effort } from './models.ts';
import { CLEARING, type Backend, type Frame, type OldFrames, type Reply } from './players.ts';
import { post } from './post.ts';
import { imageType } from './room.ts';
import { site } from './site.ts';

/** The parts of the response the backend reads; the rest is kept in raw as it came. vLLM gives the reasoning as
 * reasoning, others as reasoning_content. */
type Call = { id: string; function?: { name?: string; arguments?: string } };
type Message = { role: string; content?: string | null; reasoning?: string | null; reasoning_content?: string | null; tool_calls?: Call[] | null };
type Response = {
  choices?: { message?: Message; finish_reason?: string }[];
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    prompt_tokens_details?: { cached_tokens?: number | null; multimodal_tokens?: { image?: number } | null } | null;
  };
};

// The action is free text, as for Claude and Gemini; the harness checks it.
const TOOL = {
  type: 'function',
  function: {
    name: ACT.name,
    description: ACT.description,
    parameters: { type: 'object', properties: { token: { type: 'string' } }, required: ['token'], additionalProperties: false },
  },
};

// Too many requests, busy, or failing, or no server there (one starting, or started again): tried again as the other
// backends do, after 4 s, doubling, at most a minute, up to fifteen times, and the wait is not the model's.
const RETRY = [429, 500, 502, 503, 504, 529];
const UNREACHABLE = ['ECONNREFUSED', 'ECONNRESET', 'EPIPE', 'ETIMEDOUT'];
const TRIES = 15;
// The model's context. vLLM refuses a request whose prompt's text and max_tokens together pass it, before it counts the
// images, saying how long the context is ("This model's maximum context length is 262144 tokens. However, you
// requested 65536 output tokens and your prompt contains at least 196609 input tokens", the least that would pass it,
// not the prompt's length), or that max_tokens is longer than all of it ("max_tokens=65536 cannot be greater than
// max_model_len=8192"). Once it has said, each request asks for no more than the room the prompt leaves, reckoned from
// the last (TEXT_ALLOWANCE for what text the turn adds), and is sent again asking for that once if refused; with the
// images counted, vLLM gives a reply only the room there is, which ends it cut off as running out of output tokens
// does. A prompt that fills the context by itself ("Input length (263012) exceeds model's maximum context length
// (262144)"), or a request refused again, ends the run cut off too.
const CONTEXT_LENGTH = /maximum context length is (\d+) tokens|max_model_len=(\d+)/;
const CONTEXT_FULL = /exceeds model's maximum context length/i;
const TEXT_ALLOWANCE = 2_048;
// Its reasoning, given back, is nearly all of what a long run's prompt holds once its frames are cleared: Qwen3.8's
// runs with no budget of actions filled its 262k context with it in about an hour. So once the room a prompt leaves
// for the reply falls below a quarter of the context (or the most a reply may take, if less), the reasoning of every
// turn but the last ten is left out, for good, as Claude's backend leaves out the thinking of the turns it clears to
// keep a request within the API's limits, and the run plays on.
const REASONING_KEPT = 10;
// What an action's result says once it has been cleared.
const CLEARED = 'Cleared to save space.';
// A reply that thinks long can keep its answer waiting for minutes (post.ts), since nothing comes until it is done: the
// longest it may be, 65,536 tokens, would take half an hour at the 36 tokens a second Qwen3.8 decoded at late in long
// runs. Ten minutes, enough for runs of fifteen, ended runs of eight hours in error, their replies longer as they went.
const WAIT = 40 * 60_000;

/** The action a call asks for: its token, or, where its arguments are not the JSON the tool asks for, the arguments as
 * they came, which the harness refuses as no action and says so to the player. */
function tokenOf({ call }: { call: Call }): string {
  const argumentsText = call.function?.arguments ?? '';
  try {
    const token = (JSON.parse(argumentsText) as { token?: unknown }).token;
    return typeof token === 'string' ? token : argumentsText;
  } catch {
    return argumentsText;
  }
}

/** Where the open model backend had got to after a reply (Reply.state): how many action results, from the first, it
 * had cleared, and how many turns, from the first, went back without their reasoning; of the last request, its
 * prompt's tokens, about how many of them each frame took, how many frames it held and how long its reply was; and the
 * model's context, once the server had said it. */
export interface OpenaiState {
  clearedResults: number;
  unthoughtTurns: number;
  lastRequest: { promptTokens: number; tokensPerFrame: number; frames: number; outputTokens: number };
  contextLength?: number;
}

export function openaiBackend({ model, effort, oldFrames, system, state }: {
  model: string; effort: Effort; oldFrames: OldFrames; system: string; state?: OpenaiState;
}): Backend {
  // Where the requests go, the name the server knows the model by and who is asking, from the site's gateway: asked
  // now, so that a model the gateway cannot reach stops the run before it starts, and again once if a request is
  // refused.
  let endpoint = site.gateway.openai({ model });
  const request = {
    model: endpoint.model,
    max_tokens: 65_536,
    reasoning_effort: effort,
    tools: [TOOL],
    tool_choice: 'auto',
  };
  const image = ({ frame }: { frame: Frame }) => ({ type: 'image_url', image_url: { url: `data:${imageType(frame.image)};base64,${frame.image.toString('base64')}` } });
  const callsOf = ({ reply }: { reply: Reply }) => (reply.raw as Response).choices?.[0]?.message?.tool_calls ?? [];
  // How many action results, from the first, are cleared, and how many turns, from the first, go back without their
  // reasoning; and of the last request, its prompt's tokens, about how many of them each frame took, how many frames it
  // held and how long its reply was, which say when clearing is due, what it would save, and how long the next prompt
  // will be. The model's context, once the server has said it. A conversation going on from another starts where that
  // one had got to.
  let clearedResults = state?.clearedResults ?? 0, unthoughtTurns = state?.unthoughtTurns ?? 0;
  let lastRequest = { ...(state?.lastRequest ?? { promptTokens: 0, tokensPerFrame: 0, frames: 0, outputTokens: 0 }) };
  let contextLength: number | undefined = state?.contextLength;
  const stateNow = (): OpenaiState => ({ clearedResults, unthoughtTurns, lastRequest: { ...lastRequest }, contextLength });

  // One request: tried again while the server is busy, failing or not there, and once signed in afresh if the last was
  // refused. The time spent on refused requests and waiting to send them again is not the model's (Reply.waited). A
  // request too long for the context comes back as the server's refusal, with the context's length where it says it.
  let waitedSeconds = 0;
  async function send({ payload }: { payload: Record<string, unknown> }): Promise<{ response: Response } | { refusal: unknown; context?: number }> {
    let renewed = false;
    for (let attempt = 1; ; attempt++) {
      const headers = { ...endpoint.headers, 'content-type': 'application/json', 'user-agent': 'flint-harness' };
      const sentAt = Date.now();
      let answer: { status: number; text: string } | undefined;
      try {
        answer = await post({ url: `${endpoint.url}/chat/completions`, headers, body: JSON.stringify(payload), certificate: endpoint.certificate, waitMs: WAIT, who: model });
      } catch (error) {
        if (!UNREACHABLE.includes((error as NodeJS.ErrnoException).code ?? '') || attempt >= TRIES) throw error;
      }
      if (answer?.status === 200) return { response: JSON.parse(answer.text) };
      const stated = answer?.status === 400 ? CONTEXT_LENGTH.exec(answer.text) : null;
      if (answer?.status === 400 && (stated || CONTEXT_FULL.test(answer.text))) {
        waitedSeconds += (Date.now() - sentAt) / 1000;
        return { refusal: JSON.parse(answer.text), context: stated ? Number(stated[1] ?? stated[2]) : undefined };
      }
      if (answer?.status === 401 && !renewed) { renewed = true; endpoint = site.gateway.openai({ model }); attempt--; continue; }
      const busy = !answer || (RETRY.includes(answer.status) && !site.gateway.spent?.({ message: answer.text }));
      if (busy && attempt < TRIES) {
        await new Promise((wake) => setTimeout(wake, 1000 * Math.min(60, 4 * 2 ** (attempt - 1))));
        waitedSeconds += (Date.now() - sentAt) / 1000;
        continue;
      }
      throw new Error(answer ? `${model} answered HTTP ${answer.status}: ${answer.text.slice(0, 2000)}` : `no answer from ${model}`);
    }
  }

  return {
    request,
    system,
    fork: () => openaiBackend({ model, effort, oldFrames, system, state: stateNow() }),
    async reply(log) {
      // Once a prompt has passed the trigger, clear every result but the last few, if that saves enough to be worth
      // rewriting the cache for; what it saves is reckoned from the frames, which are nearly all of it.
      const results = log.turns.flatMap(({ reply, results: turnResults }) => callsOf({ reply }).map((_, index) => turnResults[index]));
      let clearing: Reply['cleared'];
      if (oldFrames === 'clear' && lastRequest.promptTokens > CLEARING.trigger) {
        const clearUpTo = Math.max(clearedResults, results.length - CLEARING.keep);
        const framesToClear = results.slice(clearedResults, clearUpTo).reduce((total, seen) => total + (seen?.frames.length ?? 0), 0);
        const tokens = Math.round(framesToClear * lastRequest.tokensPerFrame);
        if (tokens >= CLEARING.atLeast) {
          clearing = { results: clearUpTo - clearedResults, tokens };
          clearedResults = clearUpTo;
        }
      }

      // The system prompt and the opening; then each assistant message exactly as it came, or without its reasoning
      // once that has been left out, and one tool message per call, in order, with the action's text and its frames
      // (moving, then at rest). A call the harness never played says so, and a cleared result keeps its place but says
      // only that it was cleared. What the harness said after a turn's results (a memo ask), then a nudge (players.ts),
      // follow in a user message of their own.
      const textParts = (...said: (string | undefined)[]) => said.filter((text): text is string => Boolean(text)).map((text) => ({ type: 'text', text }));
      const render = () => {
        const messages: unknown[] = [
          { role: 'system', content: system },
          { role: 'user', content: [{ type: 'text', text: log.opening.text }, ...log.opening.frames.map((frame) => image({ frame })), ...textParts(log.openingNudge)] },
        ];
        let resultIndex = 0, framesSent = log.opening.frames.length;
        log.turns.forEach(({ reply, results: turnResults, said, nudge }, turn) => {
          // A request the server refused for filling the context has no message to send back (a memo ask can follow it).
          const message = (reply.raw as Response).choices?.[0]?.message;
          if (message) messages.push(turn < unthoughtTurns ? { ...message, reasoning: undefined, reasoning_content: undefined } : message);
          callsOf({ reply }).forEach(({ id }, index) => {
            const seen = turnResults[index];
            let content: unknown;
            if (resultIndex++ < clearedResults) content = CLEARED;
            else if (!seen) content = 'Not played.';
            else if (!seen.frames.length) content = seen.text;
            else {
              framesSent += seen.frames.length;
              content = [{ type: 'text', text: seen.text }, ...seen.frames.map((frame) => image({ frame }))];
            }
            messages.push({ role: 'tool', tool_call_id: id, content });
          });
          if (said || nudge) messages.push({ role: 'user', content: textParts(said, nudge) });
        });
        return { messages, framesSent };
      };
      let { messages, framesSent } = render();

      // As much output as the context leaves room for, once the server has said how long it is: the last prompt, its
      // reply, which comes back in this one, and the frames since, at the last request's tokens a frame.
      waitedSeconds = 0;
      let promptEstimate = lastRequest.promptTokens + lastRequest.outputTokens + (framesSent - lastRequest.frames) * lastRequest.tokensPerFrame + TEXT_ALLOWANCE;
      const outputRoom = () => (contextLength === undefined ? request.max_tokens : Math.max(1, Math.min(request.max_tokens, Math.floor(contextLength - promptEstimate))));
      // Leave out the reasoning of every turn but the last few, once the room left for the reply is short of a quarter
      // of the context (REASONING_KEPT), reckoning the prompt shorter by those turns' output, nearly all reasoning.
      const unthink = () => {
        const upTo = Math.max(unthoughtTurns, log.turns.length - REASONING_KEPT);
        if (contextLength === undefined || upTo <= unthoughtTurns) return false;
        if (contextLength - promptEstimate >= Math.min(request.max_tokens, contextLength / 4)) return false;
        promptEstimate -= log.turns.slice(unthoughtTurns, upTo).reduce((total, { reply }) => total + reply.usage.output, 0);
        unthoughtTurns = upTo;
        ({ messages } = render());
        return true;
      };
      unthink();
      let sent = await send({ payload: { ...request, max_tokens: outputRoom(), messages } });
      // Refused for the context: sent again, once, if the server has said its length for the first time, or if leaving
      // out old reasoning is due now that it has.
      if ('refusal' in sent) {
        const learned = sent.context !== undefined && contextLength === undefined;
        if (learned) contextLength = sent.context;
        if (unthink() || learned) sent = await send({ payload: { ...request, max_tokens: outputRoom(), messages } });
      }
      // The conversation fills the model's context: no reply, nothing charged, and the run ends cut off, its refusal kept.
      if ('refusal' in sent) {
        return {
          reasoning: [], text: [], actions: [], stop: 'cut-off', usage: { input: 0, output: 0, cacheWrite: 0, cacheRead: 0 },
          cleared: clearing, state: stateNow(), waited: waitedSeconds || undefined, raw: sent.refusal,
        };
      }
      const { response } = sent;
      const usage = response.usage ?? {};
      const promptTokens = usage.prompt_tokens ?? 0, cacheRead = usage.prompt_tokens_details?.cached_tokens ?? 0;
      // A frame's tokens, from the image tokens the server counted (vLLM does), or, if it gives none, as if the prompt
      // were all frames.
      const imageTokens = usage.prompt_tokens_details?.multimodal_tokens?.image;
      lastRequest = { promptTokens, tokensPerFrame: (imageTokens ?? promptTokens) / framesSent, frames: framesSent, outputTokens: usage.completion_tokens ?? 0 };
      const choice = response.choices?.[0];
      const message = choice?.message;
      const reasoning = message?.reasoning ?? message?.reasoning_content;
      return {
        reasoning: reasoning?.trim() ? [reasoning] : [],
        text: message?.content?.trim() ? [message.content] : [],
        actions: (message?.tool_calls ?? []).map((call) => tokenOf({ call })),
        stop: choice?.finish_reason === 'content_filter' ? 'refused' : choice?.finish_reason === 'length' ? 'cut-off' : undefined,
        usage: { input: promptTokens - cacheRead, output: usage.completion_tokens ?? 0, cacheWrite: 0, cacheRead },
        cleared: clearing,
        state: stateNow(),
        waited: waitedSeconds || undefined,
        // Kept whole for the record (its finish reason and usage); its message is sent back as the assistant turn.
        raw: response,
      };
    },
  };
}
