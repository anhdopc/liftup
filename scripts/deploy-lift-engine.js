// Deploys LiftEngine (v1.1) on Arc Testnet:
//
//   pnpm compile
//   pnpm deploy:engine
//
// Sequence:
//   1. Deploy LiftEngine (owner = deployer, growthWallet = deployer)
//   2. Add `LiftEngine` to public/arc-contracts.json (existing keys kept)
//
// Does NOT switch factory.feeTo. Drain the v0 distributor first, then
// call factory.setFeeTo(LiftEngine) — see docs/lift-engine-migration.md.

const fs = require('fs');
const path = require('path');
const hre = require('hardhat');

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  const network = await hre.ethers.provider.getNetwork();
  console.log('Network: ', network.name, 'chainId', network.chainId.toString());
  console.log('Deployer:', deployer.address);

  const bal = await hre.ethers.provider.getBalance(deployer.address);
  console.log('Balance: ', hre.ethers.formatUnits(bal, 18), 'USDC (native)\n');

  // 1) LiftEngine — migrate owner to a multi-sig before mainnet via setOwner().
  console.log('→ Deploying LiftEngine…');
  const Engine = await hre.ethers.getContractFactory('LiftEngine');
  const engine = await Engine.deploy(deployer.address, deployer.address);
  await engine.waitForDeployment();
  const engineAddr = await engine.getAddress();
  console.log('  LiftEngine                =', engineAddr);

  // 2) Persist for the frontend
  const outPath = path.join(__dirname, '..', 'public', 'arc-contracts.json');
  const out = JSON.parse(fs.readFileSync(outPath, 'utf8'));
  out.LiftEngine = engineAddr;
  out.liftEngineDeployedAt = new Date().toISOString();
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2) + '\n');
  console.log(`\n✓ Wrote ${outPath}\n`);

  console.log('Next steps:');
  console.log('  1. Verify: npx hardhat verify --network arcTestnet', engineAddr, deployer.address, deployer.address);
  console.log('  2. Drain v0 distributor (final cron run + withdrawGrowth).');
  console.log('  3. factory.setFeeTo(' + engineAddr + ')');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
