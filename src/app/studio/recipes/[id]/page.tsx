import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/page-header';
import { RecipeEditor } from '@/components/recipe-editor';
import { toEditorRecipe } from '@/lib/editor-data';
import { requireActor } from '@/server/current';
import { db } from '@/server/db/client';
import { eq, inArray } from 'drizzle-orm';
import { menuItems, menuSections, menus } from '@/server/db/schema';
import { loadCatalog } from '@/server/services/catalog';

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> };

export default async function RecipePage({ params, searchParams }: Props) {
  const actor = await requireActor();
  const { id } = await params;
  const catalog = await loadCatalog(db, actor.cafeId);
  const recipe = catalog.recipes.find((r) => r.id === id);
  if (!recipe) notFound();
  const onMenus = (await db.selectDistinct({ title: menus.title }).from(menuItems)
    .innerJoin(menuSections, eq(menuSections.id, menuItems.sectionId)).innerJoin(menus, eq(menus.id, menuSections.menuId))
    .where(inArray(menuItems.recipeId, [id]))).map((m) => m.title);
  const { saved } = await searchParams;
  return (
    <>
      <PageHeader back={{ href: recipe.kind === 'prep' ? '/studio/recipes?kind=prep' : '/studio/recipes', label: recipe.kind === 'prep' ? 'Preps' : 'Dishes' }} title={recipe.name}
        description={recipe.kind === 'prep' ? 'A batch preparation. Dishes that use it inherit its cost and allergens.' : 'Change anything and the cost, profit, allergens and guest preview update immediately.'} />
      {saved && <p role="status" className="notice notice-success mb-4">Created. The live menu changes only when you publish.</p>}
      <RecipeEditor key={recipe.id} recipe={toEditorRecipe(recipe)} kind={recipe.kind} currency={actor.currency} cafeName={actor.cafeName}
        thresholds={{ healthyFrom: actor.healthyFrom, thinFrom: actor.thinFrom }} onMenus={onMenus}
        ingredients={catalog.ingredients.map((i) => ({ id: i.id, name: i.name, baseUnit: i.baseUnit, packSize: i.packSize, packPrice: i.packPrice, density: i.density, allergens: i.allergens, packUnit: i.packUnit }))}
        recipes={catalog.recipes.filter((r) => r.id !== id).map(toEditorRecipe)} />
    </>
  );
}
