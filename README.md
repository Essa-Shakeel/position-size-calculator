# Position Size Calculator

Size every trade by risk, not gut feel: shares, dollar risk, R:R and Kelly.

**Live demo: [essa-shakeel.github.io/position-size-calculator/](https://essa-shakeel.github.io/position-size-calculator/)**

[![Position Size Calculator screenshot](assets/preview.png)](https://essa-shakeel.github.io/position-size-calculator/)

[![tests](https://github.com/Essa-Shakeel/position-size-calculator/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/position-size-calculator/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #51 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Investing.

## Features

- Sizes the position so a stop-out loses exactly your chosen percent of the account
- Works for long and short trades; the side comes from the stop price
- Shows position value, share of account, dollar risk and reward:risk
- Optional whole-share or fractional-share sizing
- Half-Kelly sizing from your win rate and payoff ratio, with a warning on oversized positions

## How it works

Risk budget is `account x risk % / 100`. Shares are `budget / |entry - stop|`, rounded down. Reward:risk is `|target - entry| / |entry - stop|`. Kelly is `f* = W - (1 - W) / R`, and half-Kelly is `f* / 2`.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/position-size-calculator.git
cd position-size-calculator
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
