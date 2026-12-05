import Link from 'next/link';
import { PageHeader } from '@/components/page-header';
import { RecipeEditor } from '@/components/recipe-editor';
import { toEditorRecipe } from '@/lib/editor-data';
import { requireActor } from '@/server/current';
import { db } from '@/server/db/client';
import { loadCatalog } from '@/server/services/catalog';

export const metadata = { title: 'New recipe' };

export default async function NewRecipePage({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const actor = await requireActor();
  const kind = (await searchParams).kind === 'prep' ? 'prep' : 'dish';
  const catalog = await loadCatalog(db, actor.cafeId);
  return (
    <>
      <PageHeader back={{ href: kind === 'prep' ? '/studio/recipes?kind=prep' : '/studio/recipes', label: kind === 'prep' ? 'Preps' : 'Dishes' }} title={kind === 'prep' ? 'New prep' : 'New dish'}
        description={catalog.ingredients.length ? 'Add lines from your ingredients and preps. Allergens are worked out for you.' : undefined} />
      {catalog.ingredients.length === 0 ? (
        <p className="notice notice-attention">Recipes are built from ingredients. <Link className="font-semibold underline" href="/studio/ingredients?new=1">Add an ingredient first</Link>.</p>
      ) : (
        <RecipeEditor recipe={null} kind={kind} currency={actor.currency} cafeName={actor.cafeName} thresholds={{ healthyFrom: actor.healthyFrom, thinFrom: actor.thinFrom }} onMenus={[]}
          ingredients={catalog.ingredients.map((i) => ({ id: i.id, name: i.name, baseUnit: i.baseUnit, packSize: i.packSize, packPrice: i.packPrice, density: i.density, allergens: i.allergens, packUnit: i.packUnit }))}
          recipes={catalog.recipes.map(toEditorRecipe)} />
      )}
    </>
  );
}
