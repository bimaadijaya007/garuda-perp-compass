# Garuda Perp Compass

[![make.fun](https://make.fun/badge/predicted-perps-week-01.svg)](https://make.fun/bounty/predicted-perps-week-01)
[![rank](https://make.fun/badge/predicted-perps-week-01/bimaadijaya007/garuda-perp-compass/rank.svg)](https://make.fun/bounty/predicted-perps-week-01)
[![reward](https://make.fun/badge/predicted-perps-week-01/bimaadijaya007/garuda-perp-compass/reward.svg)](https://make.fun/bounty/predicted-perps-week-01)

Entry for the make.fun bounty [Race a live crypto perps bot on predicted.gg for a week](https://make.fun/bounty/predicted-perps-week-01): a conservative crypto perpetuals paper-trading bot on predicted.gg, scored by annualized MPPM (gamma = 10).

## Strategy

MPPM at gamma = 10 penalizes variance steeply and liquidation scores the floor, so the bot trades small and steady:

- **Universe**: BTC, ETH and SOL USD perpetuals (`<BASE>-PERP.HYPERLIQUID`, `asset_class: "crypto"`), around the clock. Perpetuals only; the one resting spot order is the $1 bind order, which never fills.
- **Exposure cap**: at most 6% of equity per symbol, gross under ~18%.
- **Signal**: fast/slow average drift, 0.002 threshold, prices every 60 seconds from Hyperliquid's public API (predicted.gg serves no quotes).
- **Tagging**: every race order carries `client_order_id` `mf1.<commit8>.<n>`.

## Layout

- `main.ts` — sandbox entrypoint: copies `PREDICTED.json` to `/output/PREDICTED.json`. No network, no secrets.
- `PREDICTED.json` — bind-by-receipt file for the fresh agent `garuda-perp-compass`.
- `node/bot.mjs` — live bot, run with `CT_API_KEY` and `RACE_COMMIT8`. Never commit keys.
- `node/bind.mjs` — reproduces the bind receipt.

Paper trading only. MIT licensed.
