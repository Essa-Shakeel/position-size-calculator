// Position sizing from a fixed risk budget. Pure math, no DOM.
// Side is read from the stop: stop below entry is a long, stop above entry is a short.

/**
 * @param {{account:number, riskPct:number, entry:number, stop:number, target:number,
 *   fractional?:boolean, winRate?:number, payoff?:number}} p
 *   riskPct is a percent (1 means 1%). winRate is a percent (45 means 45%). payoff is the average win / average loss ratio.
 */
export function positionSize(p) {
  const account = Math.max(0, Number(p.account) || 0);
  const riskPct = Math.max(0, Number(p.riskPct) || 0);
  const entry = Number(p.entry) || 0;
  const stop = Number(p.stop) || 0;
  const target = Number(p.target) || 0;
  const budget = (account * riskPct) / 100; // dollars you are willing to lose
  const perShare = Math.abs(entry - stop); // dollars lost per share if the stop hits
  const side = stop < entry ? 'long' : stop > entry ? 'short' : '';

  const out = {
    side, budget, perShare, shares: 0, positionValue: 0, pctOfAccount: 0,
    dollarRisk: 0, reward: 0, rr: 0, kelly: null, halfKelly: null, warning: '',
  };
  if (entry <= 0 || perShare === 0) {
    out.warning = 'Entry and stop must be different prices above zero.';
  } else {
    // Small epsilon keeps 3.0000000004 style float noise from dropping a share.
    const raw = budget / perShare + 1e-9;
    out.shares = p.fractional ? Math.floor(raw * 100) / 100 : Math.floor(raw);
    out.positionValue = out.shares * entry;
    out.pctOfAccount = account > 0 ? out.positionValue / account : 0;
    out.dollarRisk = out.shares * perShare;
    out.reward = side === 'short' ? entry - target : target - entry;
    out.rr = out.reward / perShare;
    if (out.positionValue > account && account > 0) {
      out.warning = 'Position is larger than the account. This needs margin or leverage.';
    } else if (out.reward <= 0) {
      out.warning = 'Target is on the wrong side of entry for this stop.';
    }
  }

  // Kelly: f* = W - (1 - W) / R, with W the win rate and R the payoff ratio.
  const W = Number(p.winRate) / 100;
  const R = Number(p.payoff);
  if (W > 0 && W < 1 && R > 0) {
    out.kelly = W - (1 - W) / R;
    out.halfKelly = out.kelly / 2;
  }
  return out;
}
