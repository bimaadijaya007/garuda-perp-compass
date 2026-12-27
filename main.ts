// Sandbox entrypoint for predicted-perps-week-01 (program/v1, Node 22, standard library only).
// Copies PREDICTED.json from the repository root (/bot) to /output/PREDICTED.json.
// Live trading runs on your own infrastructure using node/bot.mjs;
// this sandbox runs with no network and env_secrets: false.
//
// Garuda Perp Compass — authored strategy notes (the live logic lives in node/bot.mjs):
// Perpetuals never expire, so there is no resolution jump to dodge; the dangers are
// variance and liquidation, and MPPM at gamma = 10 prices both brutally — liquidation
// scores the floor. This entry therefore trades BTC, ETH and SOL perps at a small
// fraction of equity per symbol, keeps gross exposure low enough that a correlated
// crypto sell-off is a drawdown rather than a wipeout, and only follows drift when
// the fast/slow averages disagree by more than noise. Standing aside in a chop is
// a deliberate choice: funding and fees bleed a hyperactive bot, while a flat book
// keeps the certainty-equivalent return intact.

import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Strategy constants mirrored from node/bot.mjs so the sandbox entrypoint documents
// the risk envelope even though it never trades: traded symbols, per-symbol and
// gross exposure caps, drift threshold, poll cadence, and the scoring gamma.
const SYMBOLS = ['BTC-PERP.HYPERLIQUID', 'ETH-PERP.HYPERLIQUID', 'SOL-PERP.HYPERLIQUID'] as const;
const MAX_EQUITY_PER_SYMBOL = 0.06;
const MAX_GROSS_EXPOSURE = 0.18;
const DRIFT_THRESHOLD = 0.002;
const POLL_SECONDS = 60;
const MPPM_GAMMA = 10;

// Referenced once so the constants above are part of the authored program, not dead text.
console.log(
  `garuda-perp-compass: gamma=${MPPM_GAMMA} symbols=${SYMBOLS.join(',')} ` +
    `perSymbol=${MAX_EQUITY_PER_SYMBOL} gross<=${MAX_GROSS_EXPOSURE} ` +
    `drift=${DRIFT_THRESHOLD} poll=${POLL_SECONDS}s`,
);

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'PREDICTED.json'), join(OUTPUT_DIR, 'PREDICTED.json'));
} catch (err) {
  console.error(`PREDICTED.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
