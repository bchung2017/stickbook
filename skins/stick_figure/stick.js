// The stick figure as a skin: stick.js's own drawing on its own proportions. `look` dresses it (see stick.js).
import { stick } from '../../src/stick.js';

export default {
  name: 'stick', title: 'Stick figure', category: 'stick figure', status: 'approved', source: 'src/stick.js, unchanged',
  description: 'The original figure: round head, stroke body and limbs, clothes and hair from a look.',
  draw(g, m, { x, y, H, pose, look, color = '#f2efe8', place }) { stick(g, x, y, H, pose, color, { ...place, look }); },
};
