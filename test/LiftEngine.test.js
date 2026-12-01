const { expect } = require('chai');
const { ethers } = require('hardhat');

const usdc = (n) => ethers.parseUnits(String(n), 6);

describe('LiftEngine', () => {
  let engine, token, owner, growth, a, b, c, stranger;

  beforeEach(async () => {
    [owner, growth, a, b, c, stranger] = await ethers.getSigners();
    token = await (await ethers.getContractFactory('MockERC20')).deploy('USD Coin', 'USDC', 6);
    engine = await (await ethers.getContractFactory('LiftEngine')).deploy(owner.address, growth.address);
    // 1000 USDC of "fee inflow" sent straight to the engine.
    await token.mint(await engine.getAddress(), usdc(1000));
  });

  it('settle splits inflow per immutable weights', async () => {
    await expect(engine.settle(token)).to.emit(engine, 'Settled');
    const bk = await engine.getBuckets(token);
    expect(bk.growth_).to.equal(usdc(100));
    expect(bk.bonus_).to.equal(usdc(45));
    expect(bk.dailyTrader_).to.equal(usdc(189));
    expect(bk.dailyLp_).to.equal(usdc(126));
    expect(bk.weeklyTrader_).to.equal(usdc(189));
    expect(bk.weeklyLp_).to.equal(usdc(126));
    expect(bk.monthlyTrader_).to.equal(usdc(135));
    expect(bk.monthlyLp_).to.equal(usdc(90));
    expect(bk.unsettled_).to.equal(0);
  });

  it('settle is idempotent and only allocates new inflow', async () => {
    await engine.settle(token);
    await engine.settle(token);
    expect((await engine.getBuckets(token)).growth_).to.equal(usdc(100));
    await token.mint(await engine.getAddress(), usdc(100));
    await engine.settle(token);
    expect((await engine.getBuckets(token)).growth_).to.equal(usdc(110));
  });

  it('rounding dust is never stranded', async () => {
    await token.mint(await engine.getAddress(), 7n); // odd wei amount
    await engine.settle(token);
    const bk = await engine.getBuckets(token);
    const sum = bk.growth_ + bk.bonus_ + bk.dailyLp_ + bk.dailyTrader_
      + bk.weeklyLp_ + bk.weeklyTrader_ + bk.monthlyLp_ + bk.monthlyTrader_;
    expect(sum).to.equal(usdc(1000) + 7n);
  });

  const cases = [
    ['accrueTraderInstant', 'dailyTraderBucket', 'trader-instant'],
    ['accrueTraderWeekly', 'weeklyTraderBucket', 'trader-weekly'],
    ['accrueTraderMonthly', 'monthlyTraderBucket', 'trader-monthly'],
    ['accrueLpDaily', 'dailyLpBucket', 'lp-daily'],
    ['accrueLpWeekly', 'weeklyLpBucket', 'lp-weekly'],
    ['accrueLpMonthly', 'monthlyLpBucket', 'lp-monthly'],
  ];

  for (const [fn, bucket, cadence] of cases) {
    it(`${fn} debits ${bucket} exactly and emits Accrued`, async () => {
      await engine.settle(token);
      const before = await engine[bucket](token);
      const amts = [usdc(1), usdc(2), usdc(3)];
      await expect(engine[fn](token, [a, b, c], amts))
        .to.emit(engine, 'Accrued')
        .withArgs(ethers.encodeBytes32String(cadence), await token.getAddress(), a.address, usdc(1));
      expect(await engine[bucket](token)).to.equal(before - usdc(6));
      expect(await engine.accrued(b, token)).to.equal(usdc(2));
      expect(await engine.pendingClaims(token)).to.equal(usdc(6));
    });
  }

  it('reverts when accrual exceeds the bucket', async () => {
    await engine.settle(token);
    const bal = await engine.dailyLpBucket(token);
    await expect(engine.accrueLpDaily(token, [a, b], [bal, 1n]))
      .to.be.revertedWith('LE: exceeds bucket');
  });

  it('accrue rejects bad input and non-owner callers', async () => {
    await expect(engine.accrueLpDaily(token, [a], [1n, 2n])).to.be.revertedWith('LE: length mismatch');
    await expect(engine.accrueLpDaily(token, [], [])).to.be.revertedWith('LE: empty');
    await expect(engine.accrueLpDaily(token, [ethers.ZeroAddress], [1n])).to.be.revertedWith('LE: zero recipient');
    await expect(engine.connect(stranger).accrueLpDaily(token, [a], [1n])).to.be.revertedWith('LE: forbidden');
  });

  it('trader and LP sub-buckets drain to zero independently', async () => {
    await engine.settle(token);
    const lp = await engine.dailyLpBucket(token);
    const tr = await engine.dailyTraderBucket(token);
    await engine.accrueLpDaily(token, [a], [lp]);
    expect(await engine.dailyLpBucket(token)).to.equal(0);
    expect(await engine.dailyTraderBucket(token)).to.equal(tr);
    await engine.accrueTraderInstant(token, [b], [tr]);
    expect(await engine.dailyTraderBucket(token)).to.equal(0);
  });

  it('claim transfers, zeroes accrued and decrements pendingClaims', async () => {
    await engine.settle(token);
    await engine.accrueLpDaily(token, [a, b], [usdc(10), usdc(5)]);
    await expect(engine.connect(a).claim([token]))
      .to.emit(engine, 'Claimed').withArgs(a.address, await token.getAddress(), usdc(10));
    expect(await token.balanceOf(a)).to.equal(usdc(10));
    expect(await engine.accrued(a, token)).to.equal(0);
    expect(await engine.pendingClaims(token)).to.equal(usdc(5));
    // second claim is a no-op
    await engine.connect(a).claim([token]);
    expect(await token.balanceOf(a)).to.equal(usdc(10));
  });

  it('claimed and pending balances are not re-settled into buckets', async () => {
    await engine.settle(token);
    await engine.accrueLpDaily(token, [a], [usdc(10)]);
    await engine.connect(a).claim([token]);
    await engine.settle(token);
    expect((await engine.getBuckets(token)).unsettled_).to.equal(0);
    expect((await engine.getBuckets(token)).growth_).to.equal(usdc(100));
  });

  it('owner can only move growth/bonus, and only to growthWallet', async () => {
    await engine.settle(token);
    await engine.withdrawGrowth(token, usdc(100));
    await engine.sweepBonus(token, usdc(45));
    expect(await token.balanceOf(growth)).to.equal(usdc(145));
    await expect(engine.withdrawGrowth(token, 1n)).to.be.revertedWith('LE: insufficient growth');
    await expect(engine.connect(stranger).withdrawGrowth(token, 0n)).to.be.revertedWith('LE: forbidden');
  });

  it('launch boost is bounded and set once', async () => {
    const pair = c.address;
    await expect(engine.setLaunchBoost(pair, 1, 2, 0, 20_001)).to.be.revertedWith('LE: boost > cap');
    await expect(engine.setLaunchBoost(pair, 1, 2, 0, 10_000)).to.be.revertedWith('LE: boost <= 1.00x');
    await expect(engine.setLaunchBoost(pair, 1, 1_296_002, 0, 15_000)).to.be.revertedWith('LE: duration > cap');
    await engine.setLaunchBoost(pair, 1, 100, 10, 15_000);
    await expect(engine.setLaunchBoost(pair, 1, 100, 10, 15_000)).to.be.revertedWith('LE: already set');
  });

  it('setOwner transfers control', async () => {
    await engine.setOwner(stranger);
    await expect(engine.setOwner(a)).to.be.revertedWith('LE: forbidden');
    expect(await engine.owner()).to.equal(stranger.address);
  });
});
