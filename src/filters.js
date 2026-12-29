import { GROUPS, catSlug } from './categories';

export const SLEEVES = ['Sleeveless', 'Short Sleeve', 'Half Sleeve', '3/4 Sleeve', 'Full Sleeve'];
export const SIZES = ['S', 'M', 'L', 'XL', 'XXL', '3XL', 'Free Size'];
export const NECKS = ['Round', 'V Neck', 'Square', 'Boat', 'Collar', 'High Neck'];
export const FABRICS = [
  'Cotton',
  'Rayon',
  'Silk',
  'Silk Blend',
  'Georgette',
  'Chiffon',
  'Crepe',
  'Denim',
  'Hosiery',
  'Linen',
];
export const OCCASIONS = ['Daily Wear', 'Office Wear', 'Party Wear', 'Festive', 'Wedding'];

const NO_SLEEVE_NECK_GROUPS = new Set(['bottom-wear', 'shawls']);
const NO_SLEEVE_NECK_CATS = new Set(
  GROUPS.filter(g => NO_SLEEVE_NECK_GROUPS.has(g.slug))
    .flatMap(g => g.cats.map(catSlug))
);

export function hasSleeveAndNeck({ category = '', groupSlug = '' } = {}) {
  if (groupSlug && NO_SLEEVE_NECK_GROUPS.has(groupSlug)) return false;
  if (category && NO_SLEEVE_NECK_CATS.has(catSlug(category))) return false;
  return true;
}
