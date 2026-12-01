// Deploys LiftUp's AMM + LiftEngine on Arc Mainnet:
//
//   pnpm compile
//   pnpm deploy:mainnet
//
// Sequence:
//   1. Deploy LiftupFactory (feeToSetter = deployer)
//   2. Deploy LiftupRouter pointing at the factory
//   3. Deploy LiftEngine (owner = deployer, growthWallet = deployer)
//   4. Set factory.feeTo = LiftEngine
//   5. Create USDC/EURC, USDC/cirBTC, EURC/cirBTC pairs
//   6. Write addresses to public/arc-contracts.mainnet.json
//
// Liquidity is NOT seeded here. Transfer factory feeToSetter and
// LiftEngine owner to a multi-sig after deploy.

const fs = require('fs');
const path = require('path');
const hre = require('hardhat');

const USDC = '0x3600000000000000000000000000000000000000';
const EURC = '0xbEf5f6d51CB62b58e6A8f77868681825C6fe21c1';
const CIRBTC = '0x171A4217b86A807A64eB94757Db6849fb4bDbAA0';
const ARC_MAINNET_CHAIN_ID = 5042n;

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  const network = await hre.ethers.provider.getNetwork();
  console.log('Network: ', network.name, 'chainId', network.chainId.toString());
  console.log('Deployer:', deployer.address);
  if (network.chainId !== ARC_MAINNET_CHAIN_ID && process.env.ALLOW_NON_MAINNET !== '1') {
    throw new Error(`Expected chainId ${ARC_MAINNET_CHAIN_ID}, got ${network.chainId}`);
  }

  const bal = await hre.ethers.provider.getBalance(deployer.address);
  console.log('Balance: ', hre.ethers.formatUnits(bal, 18), 'USDC (native)\n');

  // 1) LiftupFactory
  console.log('→ Deploying LiftupFactory…');
  const factory = await (await hre.ethers.getContractFactory('LiftupFactory')).deploy(deployer.address);
  await factory.waitForDeployment();
  const factoryAddr = await factory.getAddress();
  console.log('  LiftupFactory =', factoryAddr);

  // 2) LiftupRouter
  console.log('\n→ Deploying LiftupRouter…');
  const router = await (await hre.ethers.getContractFactory('LiftupRouter')).deploy(factoryAddr);
  await router.waitForDeployment();
  const routerAddr = await router.getAddress();
  console.log('  LiftupRouter  =', routerAddr);

  // 3) LiftEngine
  console.log('\n→ Deploying LiftEngine…');
  const engine = await (await hre.ethers.getContractFactory('LiftEngine')).deploy(deployer.address, deployer.address);
  await engine.waitForDeployment();
  const engineAddr = await engine.getAddress();
  console.log('  LiftEngine    =', engineAddr);

  // 4) Route all pair fees to LiftEngine
  console.log('\n→ Wiring factory.feeTo = LiftEngine…');
  await (await factory.setFeeTo(engineAddr)).wait();
  console.log('  feeTo         =', await factory.feeTo());

  // 5) Pairs
  const pairs = {};
  for (const [name, a, b] of [
    ['USDC/EURC', USDC, EURC],
    ['USDC/cirBTC', USDC, CIRBTC],
    ['EURC/cirBTC', EURC, CIRBTC],
  ]) {
    console.log(`\n→ Creating ${name} pair…`);
    await (await factory.createPair(a, b)).wait();
    pairs[name] = await factory.getPair(a, b);
    console.log(`  ${name.padEnd(12)}=`, pairs[name]);
  }

  // 6) Persist for the frontend
  const out = {
    network: 'arc-mainnet',
    chainId: Number(network.chainId),
    LiftupFactory: factoryAddr,
    LiftupRouter: routerAddr,
    LiftEngine: engineAddr,
    USDC,
    EURC,
    cirBTC: CIRBTC,
    pairs,
    feeToSetter: deployer.address,
    growthWallet: deployer.address,
    deployedAt: new Date().toISOString(),
  };
  const outPath = path.join(__dirname, '..', 'public', 'arc-contracts.mainnet.json');
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2) + '\n');
  console.log(`\n✓ Wrote ${outPath}\n`);

  console.log('Next steps:');
  console.log('  1. Seed liquidity for each pair.');
  console.log('  2. factory.setFeeToSetter(<multisig>) and engine.setOwner(<multisig>).');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
