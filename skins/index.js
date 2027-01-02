// The skins: what can be drawn on the skeleton. Grouped by category; add a skin to its category's folder and list it here.
import stick from './stick_figure/stick.js';
import hat from './shape_character/hat.js';
import heart from './shape_character/heart.js';

export const SKINS = Object.fromEntries([stick, hat, heart].map((s) => [s.name, s]));
export const CATEGORIES = Object.values(SKINS).reduce((by, s) => ({ ...by, [s.category]: [...(by[s.category] || []), s.name] }), {});
