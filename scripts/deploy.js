import fs from 'node:fs';
import { formatEther, parseEther } from 'viem';
import { compile } from '../src/compile.js';
import { publicClient, wallets, chain, txUrl, addressUrl } from '../src/chain.js';

// Deploys AgentJobBoard from the client wallet and gives worker + verifier gas money.
const { abi, bytecode } = compile();
const { client } = wallets;
const balance = await publicClient.getBalance({ address: client.account.address });
console.log(`network ${chain.name}, client ${client.account.address} has ${formatEther(balance)} AVAX`);
if (balance < parseEther('0.05')) throw new Error('client needs at least 0.05 test AVAX: use the faucet first');

const hash = await client.client.deployContract({ abi, bytecode });
const { contractAddress } = await publicClient.waitForTransactionReceipt({ hash });
console.log(`deployed AgentJobBoard ${contractAddress}\n  ${txUrl(hash)}`);

const gas = parseEther(process.env.GAS_TOPUP || '0.02');
for (const role of ['worker', 'verifier']) {
  const to = wallets[role].account.address;
  if ((await publicClient.getBalance({ address: to })) >= gas) continue;
  const h = await client.client.sendTransaction({ to, value: gas });
  await publicClient.waitForTransactionReceipt({ hash: h });
  console.log(`gas for ${role} ${to}\n  ${txUrl(h)}`);
}

// Save the address into .env so the server picks it up.
const envPath = new URL('../.env', import.meta.url);
let env = fs.readFileSync(envPath, 'utf8');
env = /^BOARD_ADDRESS=.*$/m.test(env) ? env.replace(/^BOARD_ADDRESS=.*$/m, `BOARD_ADDRESS=${contractAddress}`) : `${env}\nBOARD_ADDRESS=${contractAddress}\n`;
fs.writeFileSync(envPath, env, { mode: 0o600 });
console.log(`\nBOARD_ADDRESS saved to .env  ${addressUrl(contractAddress)}`);
