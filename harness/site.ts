//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Where the harness's model requests go and how they sign in, and where its finished runs are kept: the site it runs
// at. The backends (claude.ts, gemini.ts) and store.ts ask the site, rather than each knowing one of its own. By
// default it is each provider's public API, signed in with a key from the environment, and runs are kept in runs/
// alone.

import type { ClientOptions } from '@anthropic-ai/sdk';
import { ownServer } from './models.ts';
import type { Certificate } from './post.ts';

/** Where model requests go and how they sign in. anthropic(), gemini() and openai() are asked again once after a
 * request is refused (401), so a token can be renewed. */
export interface Gateway {
  /** The Anthropic client's options: baseURL, apiKey or authToken, defaultHeaders, fetch. The backend adds its own
   * (maxRetries: 0, since it sends a request again itself). */
  anthropic(): ClientOptions;
  /** The name this gateway serves a Claude model by; by default its id. */
  anthropicModel?(options: { model: string }): string;
  /** Where a Gemini model's generateContent is, the headers saying who is asking, and a client certificate to present
   * over mutual TLS, read for each request since it may be renewed in place. */
  gemini(options: { model: string }): { url: string; headers: Record<string, string>; certificate?: Certificate };
  /** Where an open model's Chat Completions API is (its address, ending in /v1), the name it is asked for by there,
   * the headers saying who is asking, and a client certificate, as for Gemini. */
  openai(options: { model: string }): { url: string; model: string; headers: Record<string, string>; certificate?: Certificate };
  /** Whether a refusal is a spent budget, which only its reset refills: the run waits for it (players.ts,
   * waitForBudget) rather than trying it again as a busy answer. */
  spent?(options: { message: string }): boolean;
  /** When a spent budget comes back, "HH:MM" in UTC: a run refused for one waits until then. */
  budgetResetsUtc?: string;
}

/** Where finished runs are copied besides runs/. Never throws: says on stderr what it could not copy. */
export interface RunStore {
  /** Copy a folder under runs/ (a run's, a suite's, or a build kept beside the runs) to its place, path being where
   * it is under runs/, '/'-separated. */
  store(options: { directory: string; path: string }): void;
}

export interface Site {
  gateway: Gateway;
  /** Where finished runs are copied besides runs/, if anywhere. */
  runStore?: RunStore;
  /** At most so many of a model's runs at once in a suite, by its id, where the gateway's quota for it calls for a cap,
   * unless --per-model says otherwise. */
  atOnce?: Record<string, number>;
  /** The site's own files that no play loads, as git pathspecs from the tree's root, which tree.ts adds to its own. */
  unplayed?: string[];
}

/** Each provider's own public API. Claude's is reached as the Anthropic client does by default: with the key in
 * ANTHROPIC_API_KEY, at ANTHROPIC_BASE_URL where that is set. Gemini's is Google's Gemini API, with the key in
 * GEMINI_API_KEY; GEMINI_BASE_URL stands in for it, to check the backend against a stand-in for the API. An open model
 * is reached at our own vLLM server for it (ownServer in models.ts). */
export const direct: Gateway = {
  anthropic: () => ({}),
  gemini({ model }) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error('No key for the Gemini API: put it in GEMINI_API_KEY, then run again.');
    const baseUrl = process.env.GEMINI_BASE_URL ?? 'https://generativelanguage.googleapis.com/v1beta/models';
    return { url: `${baseUrl}/${model}:generateContent`, headers: { 'x-goog-api-key': apiKey } };
  },
  openai: ownServer,
};

/** The site the harness runs at: each provider's public API, and runs kept in runs/ alone. To reach the models another
 * way, or copy runs elsewhere, give it another gateway or a runStore here. */
export const site: Site = { gateway: direct };
