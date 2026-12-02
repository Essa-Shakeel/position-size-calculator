// UI wiring for Position Size Calculator.
import { $, money, num, pct, kpis, table, readForm, onInput, ready } from './ui.js';
import { barChart } from './chart.js';
import { positionSize } from './calc.js';

// Exit points in R (multiples of the per-share risk). Negative means a loss.
const MULTIPLES = [-1, -0.5, 0, 1, 2, 3];

function render() {
  const f = readForm($('#inputs'));
  const r = positionSize(f);
  const dec = f.fractional ? 2 : 0;
  const sign = r.side === 'short' ? -1 : 1;

  kpis($('#kpis'), [
    { label: 'Shares', value: num(r.shares, dec), tone: 'main' },
    { label: 'Position value', value: money(r.positionValue) },
    { label: 'Share of account', value: pct(r.pctOfAccount, 1), tone: r.pctOfAccount > 1 ? 'warn' : '' },
    { label: 'Dollar risk', value: money(r.dollarRisk), tone: 'bad' },
    { label: 'Reward : risk', value: `${num(r.rr, 2)} R` },
    { label: 'Half-Kelly', value: r.halfKelly === null ? 'n/a' : r.halfKelly <= 0 ? 'No edge' : pct(r.halfKelly, 1) },
  ]);

  $('#verdict').textContent = r.warning
    || `Risking ${money(r.dollarRisk)} on ${num(r.shares, dec)} shares. The target pays ${num(r.rr, 1)} R.`;

  const pl = MULTIPLES.map((m) => m * r.dollarRisk);
  table($('#table'), ['Exit at R', 'Price', 'Profit or loss'],
    MULTIPLES.map((m, i) => [`${num(m, 1)} R`, money(f.entry + sign * m * r.perShare), money(pl[i])]),
    { num: [1, 2] });

  barChart($('#chart'), {
    labels: MULTIPLES.map((m) => `${num(m, 1)} R`),
    series: [{ name: 'Profit or loss', data: pl }],
    y: (v) => money(v, 0),
  });
}

onInput($('#inputs'), render);
render();
ready();
