// The four scenes of one evening on Candlewick Pier, easiest first.
import { pierLevel } from './scene-pier.js';
import { warungLevel } from './scene-warung.js';
import { marketLevel } from './scene-market.js';
import { kitchenLevel } from './scene-kitchen.js';

export const LEVELS = [pierLevel, warungLevel, marketLevel, kitchenLevel];

export const TOTAL_DIFFERENCES = LEVELS.reduce(
  (sum, level) => sum + level.differences.length,
  0,
);
