import fs from 'node:fs';
import { createPublicClient, createWalletClient, http } from 'viem';
import { avalancheFuji, avalanche } from 'viem/chains';
import { privateKeyToAccount } from 'viem/accounts';

// Minimal .env loader (no dependency): KEY=VALUE lines, existing env wins.
export function loadEnv(path = new URL('../.env', import.meta.url)) {
  if (!fs.existsSync(path)) return;
  for (const line of fs.readFileSync(path, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
loadEnv();

export const chain = process.env.NETWORK === 'mainnet' ? avalanche : avalancheFuji;
export const explorer = chain.id === avalanche.id ? 'https://snowtrace.io' : 'https://testnet.snowtrace.io';
export const rpc = process.env.RPC_URL || chain.rpcUrls.default.http[0];
// public Fuji RPC is slow when a hackathon room shares it: viem's default is 10 s / 3 retries
const transport = () => http(rpc, { timeout: 30_000, retryCount: 5 });
export const publicClient = createPublicClient({ chain, transport: transport() });

function key(name) {
  const k = process.env[name];
  if (!k) throw new Error(`${name} missing in .env: run npm run wallets`);
  return privateKeyToAccount(k);
}

// One wallet per agent: client, three racing workers, verifier.
const KEYS = { client: 'CLIENT_KEY', w1: 'WORKER_KEY', w2: 'WORKER2_KEY', w3: 'WORKER3_KEY', verifier: 'VERIFIER_KEY' };
export const wallets = Object.fromEntries(
  Object.entries(KEYS).map(([role, name]) => {
    const account = key(name);
    return [role, { account, client: createWalletClient({ account, chain, transport: transport() }) }];
  }),
);

export function artifact() {
  return JSON.parse(fs.readFileSync(new URL('../build/AgentJobBoard.json', import.meta.url), 'utf8'));
}

export const txUrl = (hash) => `${explorer}/tx/${hash}`;
export const addressUrl = (a) => `${explorer}/address/${a}`;
