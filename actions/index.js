// The dictionary. Add an action: write actions/<name>.js, list it here, run `npm run preview`, and have its strip approved.
import swing_maul from './swing_maul.js';
import shovel_dig from './shovel_dig.js';
import fall from './fall.js';
import get_up from './get_up.js';
import kneel from './kneel.js';
import crouch from './crouch.js';
import hand_over from './hand_over.js';
import point from './point.js';
import roll_barrel from './roll_barrel.js';
import pump_lever from './pump_lever.js';
import drag_person from './drag_person.js';
import carry_person from './carry_person.js';
import handshake from './handshake.js';
import talk from './talk.js';

export const ACTIONS = Object.fromEntries([swing_maul, shovel_dig, fall, get_up, kneel, crouch, hand_over, point, roll_barrel, pump_lever, drag_person, carry_person, handshake, talk].map((a) => [a.name, a]));
