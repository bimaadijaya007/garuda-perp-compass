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

## Why this shape

Annualized MPPM at gamma = 10 behaves like a certainty-equivalent return: variance
is charged at a steep rate, so leverage that merely scales both return and
volatility destroys score, and a liquidation ends the race at the floor. The bot is
therefore sized like a risk-parity overlay, not a directional punt — a few percent
of equity per symbol, gross exposure capped well below equity, and three symbols
whose correlation is real but imperfect. The drift signal is intentionally weak and
slow (60-second public prices, 0.002 threshold): it exists to tilt exposure with
the prevailing trend and to keep the bot out of directionless chop, where fees and
funding would otherwise grind the equity curve down for no expected gain. When the
signal is flat, the correct position is no position.

## Layout

- `main.ts` — sandbox entrypoint: copies `PREDICTED.json` to `/output/PREDICTED.json`. No network, no secrets.
- `PREDICTED.json` — bind-by-receipt file for the fresh agent `garuda-perp-compass`.
- `node/bot.mjs` — live bot, run with `CT_API_KEY` and `RACE_COMMIT8`. Never commit keys.
- `node/bind.mjs` — reproduces the bind receipt.

## Risk notes

- **Liquidation risk**: the binding constraint. Small per-symbol caps and low
  gross exposure keep margin distance large even in a correlated BTC/ETH/SOL drop.
- **Correlation risk**: in a market-wide sell-off the three symbols move together;
  the gross cap, not the per-symbol cap, is what bounds that scenario.
- **Funding and fee risk**: perpetuals charge funding and every rebalance pays
  spread/fees, so turnover is throttled by the drift threshold and poll cadence.
- **Venue/quote risk**: predicted.gg serves no quotes, so prices come from
  Hyperliquid's public API; a stale or divergent quote can mistime entries, which
  the small sizing is designed to absorb.
- **Operational risk**: the live bot runs outside the sandbox with its own key;
  the sandbox entrypoint only copies `PREDICTED.json` and holds no secrets.

Paper trading only. MIT licensed.
