import { test } from 'node:test';
import assert from 'node:assert/strict';
import ganache from 'ganache';
import { createWalletClient, createPublicClient, custom, parseEther } from 'viem';
import { privateKeyToAccount, generatePrivateKey } from 'viem/accounts';
import { compile } from '../src/compile.js';

// Full escrow lifecycle on an in-process EVM: post, claim, submit, approve / reject.
test('escrow lifecycle', async () => {
  const keys = [0, 1, 2, 3].map(() => generatePrivateKey());
  const provider = ganache.provider({ logging: { quiet: true }, chain: { hardfork: 'merge' }, wallet: { accounts: keys.map((secretKey) => ({ secretKey, balance: `0x${(100n * 10n ** 18n).toString(16)}` })) } });
  // local signing (eth_sendRawTransaction), the same way the agents sign on Fuji
  const [client, worker, verifier, stranger] = keys.map((k) => privateKeyToAccount(k));
  const pub = createPublicClient({ transport: custom(provider) });
  const as = (account) => createWalletClient({ account, transport: custom(provider) });
  const { abi, bytecode } = compile();
  const chain = { id: Number(await provider.request({ method: 'eth_chainId' })), name: 'ganache', nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 }, rpcUrls: { default: { http: [] } } };

  const deployHash = await as(client).deployContract({ abi, bytecode, chain });
  const address = (await pub.waitForTransactionReceipt({ hash: deployHash })).contractAddress;
  const write = async (account, functionName, args, value) => {
    const hash = await as(account).writeContract({ address, abi, functionName, args, value, chain });
    return pub.waitForTransactionReceipt({ hash });
  };
  const fails = (account, fn, args) => assert.rejects(() => as(account).writeContract({ address, abi, functionName: fn, args, chain }));

  // happy path: worker gets paid
  await write(client, 'postJob', ['find 3 Vienna crypto meetups', verifier.address], parseEther('1'));
  await fails(client, 'claim', [0n]); // client cannot work its own job
  await write(worker, 'claim', [0n]);
  await fails(stranger, 'submit', [0n, 'nope']);
  await write(worker, 'submit', [0n, 'result']);
  await fails(stranger, 'approve', [0n, 'x']);
  const before = await pub.getBalance({ address: worker.address });
  await write(verifier, 'approve', [0n, 'good']);
  assert.equal((await pub.getBalance({ address: worker.address })) - before, parseEther('1'));
  await fails(verifier, 'approve', [0n, 'twice']); // no double payout

  // reject path: client gets refunded
  await write(client, 'postJob', ['second job', verifier.address], parseEther('2'));
  await write(worker, 'claim', [1n]);
  await write(worker, 'submit', [1n, 'bad']);
  const clientBefore = await pub.getBalance({ address: client.address });
  await write(verifier, 'reject', [1n, 'wrong']);
  assert.equal((await pub.getBalance({ address: client.address })) - clientBefore, parseEther('2'));

  // cancel: open job refundable by client only; stale claim refundable after timeout
  await write(client, 'postJob', ['third', verifier.address], parseEther('1'));
  await fails(worker, 'cancel', [2n]);
  await write(client, 'cancel', [2n]);
  await write(client, 'postJob', ['fourth', verifier.address], parseEther('1'));
  await write(worker, 'claim', [3n]);
  await fails(client, 'cancel', [3n]); // worker still inside the timeout
  await provider.request({ method: 'evm_increaseTime', params: [3601] });
  await provider.request({ method: 'evm_mine', params: [] });
  await write(client, 'cancel', [3n]);
  await fails(worker, 'submit', [3n, 'too late']);
  assert.equal(await pub.readContract({ address, abi, functionName: 'jobCount' }), 4n);

  // claim race: two workers claim the same job, both txs are mined (explicit gas skips estimateGas), only the first wins
  await write(client, 'postJob', ['race', verifier.address], parseEther('1'));
  const claimWithGas = (account) => as(account).writeContract({ address, abi, functionName: 'claim', args: [4n], chain, gas: 150_000n }).then((hash) => pub.waitForTransactionReceipt({ hash }));
  assert.equal((await claimWithGas(worker)).status, 'success');
  assert.equal((await claimWithGas(stranger)).status, 'reverted');
  await assert.rejects(() => pub.simulateContract({ address, abi, functionName: 'claim', args: [4n], account: stranger }), /not open/);
  assert.equal((await pub.readContract({ address, abi, functionName: 'jobs', args: [4n] }))[2], worker.address);
});
