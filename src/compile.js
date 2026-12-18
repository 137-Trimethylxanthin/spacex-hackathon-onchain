import fs from 'node:fs';
import solc from 'solc';

// Compiles contracts/AgentJobBoard.sol and caches abi + bytecode in build/.
export function compile() {
  const source = fs.readFileSync(new URL('../contracts/AgentJobBoard.sol', import.meta.url), 'utf8');
  const input = {
    language: 'Solidity',
    sources: { 'AgentJobBoard.sol': { content: source } },
    // paris: no PUSH0 surprises on any EVM (ganache in tests, C-Chain in prod)
    settings: { optimizer: { enabled: true, runs: 200 }, evmVersion: 'paris', outputSelection: { '*': { '*': ['abi', 'evm.bytecode.object'] } } },
  };
  const out = JSON.parse(solc.compile(JSON.stringify(input)));
  const errors = (out.errors || []).filter((e) => e.severity === 'error');
  if (errors.length) throw new Error(errors.map((e) => e.formattedMessage).join('\n'));
  const c = out.contracts['AgentJobBoard.sol'].AgentJobBoard;
  const artifact = { abi: c.abi, bytecode: `0x${c.evm.bytecode.object}` };
  fs.mkdirSync(new URL('../build/', import.meta.url), { recursive: true });
  fs.writeFileSync(new URL('../build/AgentJobBoard.json', import.meta.url), JSON.stringify(artifact, null, 2));
  return artifact;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  compile();
  console.log('compiled build/AgentJobBoard.json');
}
