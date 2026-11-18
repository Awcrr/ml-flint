//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The models the harness can run, as data: for each, the backend that speaks to its API and the efforts it takes. Its
// prices are its entry in prices.json, under its id. A model that is not here, or whose price is not in the file, is
// refused, since its spend could not be capped.

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/** The --effort settings, in each provider's own words: Claude's output_config.effort, under adaptive thinking, and
 * Gemini's thinkingLevel; an open model's reasoning_effort is one of these too. */
export const EFFORTS = ['low', 'medium', 'high', 'xhigh', 'max'] as const;
export const LEVELS = ['minimal', 'low', 'medium', 'high'] as const;
export type Effort = (typeof EFFORTS)[number] | (typeof LEVELS)[number];

// Later backends may want more here: whether actions come as tool calls or in text, how large the frames are sent,
// and a cache-hit ratio to assume where a server reports no caching. Where each provider's API is and how to sign in
// to it are the site's (site.ts), as is how many of a model's runs a suite plays at once.
export interface Model {
  /** The backend that speaks to its API, by name (play.ts has them). */
  backend: 'claude' | 'gemini' | 'openai';
  /** The --effort settings it takes, which its backend asks for in the provider's terms (Claude: adaptive thinking
   * at that output_config.effort; Gemini: that thinkingLevel; an open model: that reasoning_effort). */
  efforts: readonly Effort[];
  /** An open model's weights, which bill nothing, wherever they are served. */
  weights?: Weights;
  /** How an open model is served on our own machines, by vLLM (serve.ts), where it is; one served elsewhere, by a
   * server the site gives (site.ts), has none. */
  served?: Served;
}

/** An open model's weights on Hugging Face, and the revision served, so a run says exactly which weights played. */
export interface Weights {
  repo: string;
  revision: string;
}

/** An open model as vLLM serves it (serve.ts): the GPUs a copy of it takes, where its server listens, and the flags
 * its vLLM recipe gives it. */
export interface Served {
  /** GPUs one copy takes: tensor parallel across them. A server on more GPUs runs as many copies (serve.ts). */
  gpus: number;
  /** The most runs a copy plays at once in a suite, past which its replies slow or its KV cache no longer holds every
   * conversation; a suite plays that many for each copy its server runs. */
  runsAtOnce: number;
  /** The port its server listens on, on the machine it runs on. */
  port: number;
  /** The rest of its vLLM flags: its parsers for reasoning and tool calls, its context, and so on. */
  args: readonly string[];
}

export const MODELS: Record<string, Model> = {
  'claude-opus-5-5': { backend: 'claude', efforts: EFFORTS },
  'claude-opus-5': { backend: 'claude', efforts: EFFORTS },
  'claude-opus-4-8': { backend: 'claude', efforts: EFFORTS },
  'claude-opus-4-6': { backend: 'claude', efforts: ['low', 'medium', 'high', 'max'] },
  'claude-sonnet-5-5': { backend: 'claude', efforts: EFFORTS },
  // Gemini 4 Argon, 3.8 and 3.7 Flash refuse the minimal thinking level; 3.6 takes it.
  'gemini-4-argon': { backend: 'gemini', efforts: ['low', 'medium', 'high'] },
  'gemini-3.8-flash': { backend: 'gemini', efforts: ['low', 'medium', 'high'] },
  'gemini-3.7-flash': { backend: 'gemini', efforts: ['low', 'medium', 'high'] },
  'gemini-3.6-flash': { backend: 'gemini', efforts: LEVELS },
  // Qwen3.8 takes xhigh (its default), medium and low, and refuses high. A copy's KV cache on a B200 holds 1.72M
  // tokens, 6.6 conversations at the full 262k context: with 8 runs at once past 200k each, it evicts them, and its
  // replies all but stop. So 5, which leaves room for a sixth, should the router give a copy one more while a run just
  // ended still counts there.
  'qwen3.8-27b': {
    backend: 'openai',
    efforts: ['low', 'medium', 'xhigh'],
    weights: { repo: 'Qwen/Qwen3.8-27B', revision: '1d4bf0f2ff6012fd82039f2fa52739d0dd7c60c0' },
    served: {
      gpus: 1,
      runsAtOnce: 5,
      port: 8101,
      args: ['--max-model-len', '262144', '--reasoning-parser', 'qwen3', '--enable-auto-tool-choice', '--tool-call-parser', 'qwen3_coder'],
    },
  },
  // Kimi K3 always thinks, at low, high or max (its default), and refuses medium and xhigh. A copy takes two machines
  // of eight B200s, more than serve.ts serves, so it plays on a server elsewhere, which the site gives.
  'kimi-k3': {
    backend: 'openai',
    efforts: ['low', 'high', 'max'],
    weights: { repo: 'moonshotai/Kimi-K3', revision: 'f831ab66814297da540d832a5235f8e904f29d06' },
  },
};

/** USD per million tokens, cache writes at the five-minute rate. A request whose prompt (input, cache reads and cache
 * writes) is longer than the threshold, where there is one, is charged at the rates above it. */
export interface Rates {
  input: number;
  output: number;
  cacheWrite: number;
  cacheRead: number;
  threshold?: number;
  above?: Rates;
}

const prices: { models: Record<string, Record<string, number>> } = JSON.parse(readFileSync(resolve(import.meta.dirname, 'prices.json'), 'utf8'));

/** Where an open model we serve ourselves is reached: its vLLM server on this machine, at the port its entry gives,
 * asked for by its id, the name serve.ts serves it under. OPENAI_BASE_URL stands in for the server's address, to reach
 * one elsewhere (through a tunnel, say). Both sites' gateways send open models we serve here (site.ts). */
export function ownServer({ model }: { model: string }): { url: string; model: string; headers: Record<string, string> } {
  const served = MODELS[model]?.served;
  if (!served) throw new Error(`${model} is not served by us: it has no served entry in harness/models.ts`);
  return { url: process.env.OPENAI_BASE_URL ?? `http://127.0.0.1:${served.port}/v1`, model, headers: {} };
}

/** A model's rates from prices.json, by its id, or nothing if the file has no input and output price for it. */
export function ratesOf({ model }: { model: string }): Rates | undefined {
  const p = prices.models[model];
  if (p?.input_token_cost === undefined || p.output_token_cost === undefined) return undefined;
  // The file gives USD per token; per million, rounded to a millionth of a dollar, so that 2e-7 is 0.2 rather than
  // 0.19999999999999998. A model with no cache-write price writes none, and a cache read with no price of its own is
  // charged as an uncached token.
  const rate = (key: string, suffix: string) => Math.round((p[key + suffix] ?? p[key] ?? 0) * 1e12) / 1e6;
  const at = (suffix: string) => ({
    input: rate('input_token_cost', suffix),
    output: rate('output_token_cost', suffix),
    cacheWrite: rate('cache_write_5m_token_cost', suffix),
    cacheRead: p.cache_read_token_cost === undefined ? rate('input_token_cost', suffix) : rate('cache_read_token_cost', suffix),
  });
  return p.threshold === undefined ? at('') : { ...at(''), threshold: p.threshold, above: at('_above_threshold') };
}
