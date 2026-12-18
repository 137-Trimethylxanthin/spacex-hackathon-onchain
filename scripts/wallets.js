import fs from 'node:fs';
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';

// Creates .env with one fresh test wallet per agent role (never overwrites existing keys).
const path = new URL('../.env', import.meta.url);
let env = fs.existsSync(path) ? fs.readFileSync(path, 'utf8') : fs.readFileSync(new URL('../.env.example', import.meta.url), 'utf8');
for (const role of ['CLIENT', 'WORKER', 'WORKER2', 'WORKER3', 'VERIFIER']) {
  const re = new RegExp(`^${role}_KEY=(.*)$`, 'm');
  const current = env.match(re)?.[1];
  if (!current) env = re.test(env) ? env.replace(re, `${role}_KEY=${generatePrivateKey()}`) : `${env}\n${role}_KEY=${generatePrivateKey()}`;
  const k = env.match(re)[1];
  console.log(`${role.padEnd(8)} ${privateKeyToAccount(k).address}`);
}
fs.writeFileSync(path, env, { mode: 0o600 });
console.log('\nFund the CLIENT address with Fuji test AVAX (https://go.team1.network/faucet), then: npm run deploy');
