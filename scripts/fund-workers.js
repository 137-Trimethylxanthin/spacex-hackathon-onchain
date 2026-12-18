import { parseEther } from 'viem';
import { publicClient, wallets, txUrl } from '../src/chain.js';

// Gives every non-client agent gas money from the client wallet; skips wallets that already have enough.
const gas = parseEther(process.env.GAS_TOPUP || '0.02');
for (const role of ['w1', 'w2', 'w3', 'verifier']) {
  const to = wallets[role].account.address;
  if ((await publicClient.getBalance({ address: to })) >= gas) { console.log(`${role} ${to} has gas`); continue; }
  const h = await wallets.client.client.sendTransaction({ to, value: gas });
  await publicClient.waitForTransactionReceipt({ hash: h });
  console.log(`gas for ${role} ${to}\n  ${txUrl(h)}`);
}
