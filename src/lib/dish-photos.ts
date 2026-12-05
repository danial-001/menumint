/**
 * A small stock-photo library: common dishes get a photo automatically by name, everything else gets
 * a tinted tile with an icon. Photos are Unsplash License (credits in docs/brand/photo-credits.md).
 */
const PHOTOS: Record<string, string> = {
  'classic beef burger': 'classic-beef-burger',
  'beef burger': 'classic-beef-burger',
  cheeseburger: 'classic-beef-burger',
  'double smash burger': 'double-smash-burger',
  'smash burger': 'double-smash-burger',
  'bacon cheeseburger': 'bacon-cheeseburger',
  'crispy chicken burger': 'crispy-chicken-burger',
  'chicken burger': 'crispy-chicken-burger',
  'plant-based burger': 'plant-based-burger',
  'veggie burger': 'plant-based-burger',
  'kids’ cheeseburger & fries': 'kids-cheeseburger-fries',
  "kids' cheeseburger & fries": 'kids-cheeseburger-fries',
  'skin-on fries': 'skin-on-fries',
  fries: 'skin-on-fries',
  'onion rings': 'onion-rings',
  'vanilla milkshake': 'vanilla-milkshake',
  milkshake: 'vanilla-milkshake',
  'fresh lemonade': 'fresh-lemonade',
  lemonade: 'fresh-lemonade',
  'chocolate brownie': 'chocolate-brownie',
  brownie: 'chocolate-brownie',
};

export function dishPhoto(name: string) {
  const file = PHOTOS[name.trim().toLowerCase()];
  return file ? `/photos/dishes/${file}.webp` : null;
}

export type DishTone = 'burger' | 'side' | 'drink' | 'sweet' | 'other';

/** Picks a tile colour and icon for dishes without a photo. */
export function dishTone(name: string): DishTone {
  const n = name.toLowerCase();
  if (/burger|sandwich|wrap|toastie/.test(n)) return 'burger';
  if (/fries|rings|slaw|salad|side|wedges/.test(n)) return 'side';
  if (/shake|lemonade|cola|soda|juice|tea|coffee|latte|water/.test(n)) return 'drink';
  if (/brownie|cake|cookie|pie|ice cream|dessert/.test(n)) return 'sweet';
  return 'other';
}
