import { test } from 'node:test';
import assert from 'node:assert/strict';
import { positionSize } from '../js/calc.js';

const near = (a, b, tol = 0.005) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

// Hand-worked: budget = 10000 x 1% = 100. Risk per share = |50 - 48| = 2. Shares = 100 / 2 = 50.
// Position = 50 x 50 = 2500 (25% of account). Reward = 56 - 50 = 6, so reward:risk = 6 / 2 = 3.
test('10,000 account, 1% risk, entry 50, stop 48 gives 50 shares', () => {
  const r = positionSize({ account: 10000, riskPct: 1, entry: 50, stop: 48, target: 56 });
  assert.equal(r.side, 'long');
  assert.equal(r.shares, 50);
  near(r.positionValue, 2500);
  near(r.pctOfAccount, 0.25, 0.0001);
  near(r.dollarRisk, 100);
  near(r.rr, 3, 0.0001);
});

// Hand-worked: stop above entry is a short. Reward = 50 - 44 = 6, risk 2, so 3R.
test('short trade: stop above entry, target below, same 50 shares and 3R', () => {
  const r = positionSize({ account: 10000, riskPct: 1, entry: 50, stop: 52, target: 44 });
  assert.equal(r.side, 'short');
  assert.equal(r.shares, 50);
  near(r.rr, 3, 0.0001);
});

// Hand-worked: budget 100 / risk per share 3 = 33.33 shares. Whole shares give 33, risking 99.
test('fractional shares: 33.33 instead of 33 when the toggle is on', () => {
  const whole = positionSize({ account: 10000, riskPct: 1, entry: 50, stop: 47, target: 56 });
  const frac = positionSize({ account: 10000, riskPct: 1, entry: 50, stop: 47, target: 56, fractional: true });
  assert.equal(whole.shares, 33);
  near(whole.dollarRisk, 99);
  near(frac.shares, 33.33, 0.001);
});

// Hand-worked: f* = W - (1 - W) / R = 0.45 - 0.55 / 2 = 0.175. Half-Kelly = 0.0875.
test('Kelly: 45% win rate and 2:1 payoff gives 17.5% full and 8.75% half', () => {
  const r = positionSize({ account: 10000, riskPct: 1, entry: 50, stop: 48, target: 56, winRate: 45, payoff: 2 });
  near(r.kelly, 0.175, 0.00001);
  near(r.halfKelly, 0.0875, 0.00001);
});

// Hand-worked: f* = 0.30 - 0.70 / 1 = -0.40. A negative Kelly means no edge, so do not size up.
test('Kelly below zero means no edge', () => {
  const r = positionSize({ account: 10000, riskPct: 1, entry: 50, stop: 48, target: 56, winRate: 30, payoff: 1 });
  near(r.kelly, -0.4, 0.00001);
});

// Hand-worked: budget 50 / 0.10 per share = 500 shares x 10 = 5000, which is 5x a 1000 account.
test('position bigger than the account gives a warning', () => {
  const r = positionSize({ account: 1000, riskPct: 5, entry: 10, stop: 9.9, target: 10.5 });
  assert.equal(r.shares, 500);
  near(r.positionValue, 5000);
  assert.match(r.warning, /larger than the account/);
});

test('entry equal to stop gives zero shares and a warning, never NaN', () => {
  const r = positionSize({ account: 10000, riskPct: 1, entry: 50, stop: 50, target: 56 });
  assert.equal(r.shares, 0);
  assert.ok(r.warning.length > 0);
  assert.ok(!Number.isNaN(r.rr) && !Number.isNaN(r.pctOfAccount));
});
