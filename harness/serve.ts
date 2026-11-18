//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Serve an open model with vLLM, as its entry in models.ts says, so the openai backend can play it:
// `node harness/serve.ts qwen3.8-27b --gpus 0,1,2,3` serves it on those GPUs, under its id, at its port on this
// machine, where the gateway looks for it (ownServer in models.ts). A copy takes the GPUs its entry gives, tensor
// parallel. More GPUs than that run as many copies, each a vLLM server of its own, behind a router on the model's port
// (route.ts) that keeps each conversation on one copy, where its prefix cache is, gives a new one to the copy playing
// the fewest, says how many copies there are (GET /copies), which a suite multiplies its runs at once by, and whether
// all of them are up (GET /health). Flags after `--` go to vLLM as well (to try one before it goes in the entry). It
// runs until stopped.
//
// What this machine needs: vLLM's torch is a CUDA 13 build, which finds no GPU through the CUDA 12.9 compat libcuda
// the image puts first on LD_LIBRARY_PATH, so compat paths are left out; FlashInfer compiles kernels as the server
// starts, with the nvcc under CUDA_HOME, which must be CUDA 13 too (12's refuses its flags); and image preprocessing
// spread over every core in each of several processes thrashes the CPU, so each takes one thread.

import { parseArgs } from 'node:util';
import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { MODELS } from './models.ts';
import { route } from './route.ts';

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    gpus: { type: 'string' },
    vllm: { type: 'string', default: process.env.VLLM ?? 'vllm' },
  },
});
function fail(why: string): never { console.error(why); process.exit(2); }
const [model = '', ...extra] = positionals;
const served = (Object.hasOwn(MODELS, model) && MODELS[model].served) || fail(`usage: node harness/serve.ts <model> [--gpus 0,1] [--vllm <path>] [-- <vLLM flags>]\nserved models: ${Object.entries(MODELS).filter(([, entry]) => entry.served).map(([id]) => id).join(', ')}`);
const weights = MODELS[model].weights ?? fail(`${model} has no weights in harness/models.ts`);

// The GPUs: those given, else as many as a copy takes, from the first.
const gpus = options.gpus?.split(',').map((gpu) => gpu.trim()) ?? Array.from({ length: served.gpus }, (_, index) => String(index));
if (!gpus.length || gpus.length % served.gpus) fail(`${model} takes ${served.gpus} GPUs a copy: give a multiple of that, not ${gpus.length}`);
const copies = Array.from({ length: gpus.length / served.gpus }, (_, index) => ({
  gpus: gpus.slice(index * served.gpus, (index + 1) * served.gpus),
  // One copy listens on the model's port itself; several each on one of their own, a thousand apart, behind the router.
  port: gpus.length === served.gpus ? served.port : served.port + 1000 * (index + 1),
}));

// CUDA 13's toolkit for FlashInfer's compiles: CUDA_HOME where it is set, else where NVIDIA's packages put it.
const cudaHome = process.env.CUDA_HOME ?? ['/usr/local/cuda-13.0', '/usr/local/cuda-13'].find((path) => existsSync(join(path, 'bin/nvcc')))
  ?? fail('no CUDA 13 toolkit: install cuda-nvcc-13-0 and cuda-cudart-dev-13-0, or give its folder in CUDA_HOME');

function startCopy({ copyGpus, port }: { copyGpus: string[]; port: number }): ChildProcess {
  const args = [
    'serve', weights.repo, '--revision', weights.revision, '--served-model-name', model, '--host', '127.0.0.1', '--port', String(port),
    '--tensor-parallel-size', String(served.gpus),
    // The cached tokens in each reply's usage, which the spend charges at the cache-read price, and a request's frames,
    // more than vLLM takes by default (a long run's prompt holds hundreds before old ones are cleared).
    '--enable-prompt-tokens-details', '--limit-mm-per-prompt', JSON.stringify({ image: 512, video: 0 }),
    ...served.args, ...extra,
  ];
  const env = {
    ...process.env,
    CUDA_VISIBLE_DEVICES: copyGpus.join(','),
    LD_LIBRARY_PATH: (process.env.LD_LIBRARY_PATH ?? '').split(':').filter((path) => path && !path.includes('/compat')).join(':'),
    CUDA_HOME: cudaHome,
    PATH: `${join(cudaHome, 'bin')}:${process.env.PATH ?? ''}`,
    OMP_NUM_THREADS: '1',
  };
  return spawn(options.vllm!, args, { env, stdio: 'inherit' });
}

console.log(`serving ${model} (${weights.repo} at ${weights.revision.slice(0, 8)}) at http://127.0.0.1:${served.port}/v1: `
  + copies.map((copy) => `GPUs ${copy.gpus.join(',')}${copies.length > 1 ? ` on port ${copy.port}` : ''}`).join('; '));
const servers = copies.map((copy) => startCopy({ copyGpus: copy.gpus, port: copy.port }));
// One copy stopping stops them all, so a model is never served short of copies without anyone knowing.
const stopAll = (signal: NodeJS.Signals) => { for (const server of servers) server.kill(signal); };
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => stopAll(signal));
for (const server of servers) server.on('exit', (code, signal) => { stopAll('SIGTERM'); process.exit(code ?? (signal ? 1 : 0)); });

// Several copies are routed to (route.ts) from the model's port, where the gateway looks for it.
if (copies.length > 1) route({ port: served.port, servers: () => copies.map((copy) => `http://127.0.0.1:${copy.port}`), who: model });
