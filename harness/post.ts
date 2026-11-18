//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// A request a backend sends without an SDK (gemini.ts, openai.ts), through node's own client rather than fetch: a reply
// that thinks long can keep its answer waiting for minutes, longer than fetch waits for one (five), and node's client
// waits as long as it is told. The client certificate, where a gateway gives one, is read as each request is made,
// since it may be renewed in place.

import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';

/** A client certificate to present over mutual TLS, read for each request. */
export type Certificate = () => { cert: Buffer; key: Buffer };

/** POST a body and read the whole answer, waiting up to waitMs for it; `who` names the API in the error if none comes. */
export function post({ url, headers, body, certificate, waitMs, who }: {
  url: string; headers: Record<string, string>; body: string; certificate?: Certificate; waitMs: number; who: string;
}): Promise<{ status: number; text: string }> {
  return new Promise((done, failed) => {
    const request = (url.startsWith('https:') ? httpsRequest : httpRequest)(url, { method: 'POST', headers, timeout: waitMs, ...certificate?.() }, (res) => {
      const chunks: Buffer[] = [];
      res.on('data', (c: Buffer) => chunks.push(c));
      res.on('end', () => done({ status: res.statusCode ?? 0, text: Buffer.concat(chunks).toString('utf8') }));
      res.on('error', failed);
    });
    request.on('timeout', () => request.destroy(new Error(`no answer from ${who} in ${waitMs / 60_000} minutes`)));
    request.on('error', failed);
    request.end(body);
  });
}
