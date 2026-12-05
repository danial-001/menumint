import { allergenLabel, sortAllergens } from './allergens';
import { formatMoney } from './money';
import type { MenuSnapshot, SnapshotDish } from './snapshot';

export type ChangeGroup = 'allergens' | 'prices' | 'dishes' | 'text';
export interface MenuChange {
  group: ChangeGroup;
  dish?: string;
  summary: string;
  before?: string;
  after?: string;
  severity: 'attention' | 'normal';
}

const groupOrder: ChangeGroup[] = ['allergens', 'prices', 'dishes', 'text'];
const list = (ids: string[]) => ids.map(allergenLabel).join(', ');

function dishesOf(snapshot: MenuSnapshot | null) {
  const map = new Map<string, { dish: SnapshotDish; section: string }>();
  for (const section of snapshot?.sections ?? []) for (const dish of section.dishes) map.set(dish.recipeId, { dish, section: section.title });
  return map;
}

/** What guests will see differently if the draft is published. Allergen changes come first. */
export function diffMenus(live: MenuSnapshot | null, draft: MenuSnapshot): MenuChange[] {
  const changes: MenuChange[] = [];
  const before = dishesOf(live);
  const after = dishesOf(draft);
  const money = (v: string) => formatMoney(v, draft.currency);

  for (const [id, { dish, section }] of after) {
    const old = before.get(id);
    if (!old) {
      changes.push({ group: 'dishes', dish: dish.name, summary: `${dish.name} added to ${section}`, after: money(dish.price), severity: 'normal' });
      if (live && dish.allergens.length) {
        changes.push({ group: 'allergens', dish: dish.name, summary: `${dish.name} contains ${list(dish.allergens)}`, severity: 'attention' });
      }
      continue;
    }
    const added = sortAllergens(dish.allergens.filter((a) => !old.dish.allergens.includes(a)));
    const removed = sortAllergens(old.dish.allergens.filter((a) => !dish.allergens.includes(a)));
    if (added.length) changes.push({ group: 'allergens', dish: dish.name, summary: `${dish.name} now contains ${list(added)}`, severity: 'attention' });
    if (removed.length) changes.push({ group: 'allergens', dish: dish.name, summary: `${dish.name} no longer contains ${list(removed)}`, severity: 'normal' });
    const mayAdded = dish.mayContain.filter((a) => !old.dish.mayContain.includes(a));
    if (mayAdded.length) changes.push({ group: 'allergens', dish: dish.name, summary: `${dish.name} may now contain ${list(sortAllergens(mayAdded))}`, severity: 'attention' });
    const mayRemoved = old.dish.mayContain.filter((a) => !dish.mayContain.includes(a));
    if (mayRemoved.length) changes.push({ group: 'allergens', dish: dish.name, summary: `${dish.name} no longer lists "may contain ${list(sortAllergens(mayRemoved))}"`, severity: 'normal' });
    if (old.dish.price !== dish.price) changes.push({ group: 'prices', dish: dish.name, summary: `${dish.name} price changed`, before: money(old.dish.price), after: money(dish.price), severity: 'normal' });
    if (old.dish.name !== dish.name) changes.push({ group: 'text', dish: dish.name, summary: 'Dish renamed', before: old.dish.name, after: dish.name, severity: 'normal' });
    if (old.dish.description !== dish.description) changes.push({ group: 'text', dish: dish.name, summary: `${dish.name} description changed`, before: old.dish.description || '—', after: dish.description || '—', severity: 'normal' });
    if (old.section !== section) changes.push({ group: 'dishes', dish: dish.name, summary: `${dish.name} moved to ${section}`, before: old.section, after: section, severity: 'normal' });
  }
  for (const [id, { dish }] of before) {
    if (!after.has(id)) changes.push({ group: 'dishes', dish: dish.name, summary: `${dish.name} removed`, before: money(dish.price), severity: 'normal' });
  }
  if (live) {
    if (live.menu.title !== draft.menu.title) changes.push({ group: 'text', summary: 'Menu title changed', before: live.menu.title, after: draft.menu.title, severity: 'normal' });
    if (live.menu.subtitle !== draft.menu.subtitle) changes.push({ group: 'text', summary: 'Menu note changed', before: live.menu.subtitle || '—', after: draft.menu.subtitle || '—', severity: 'normal' });
    if (live.cafe.name !== draft.cafe.name) changes.push({ group: 'text', summary: 'Restaurant name changed', before: live.cafe.name, after: draft.cafe.name, severity: 'normal' });
    const order = (s: MenuSnapshot) => s.sections.map((x) => `${x.title}:${x.dishes.map((d) => d.recipeId).join(',')}`).join('|');
    const titles = (s: MenuSnapshot) => s.sections.map((x) => x.title).join('|');
    if (titles(live) !== titles(draft)) changes.push({ group: 'text', summary: 'Sections changed', before: live.sections.map((s) => s.title).join(', ') || '—', after: draft.sections.map((s) => s.title).join(', ') || '—', severity: 'normal' });
    else if (order(live) !== order(draft) && !changes.some((c) => c.group === 'dishes')) changes.push({ group: 'dishes', summary: 'Dish order changed', severity: 'normal' });
  }
  return changes.sort((a, b) => groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group) || (a.severity === b.severity ? 0 : a.severity === 'attention' ? -1 : 1));
}
