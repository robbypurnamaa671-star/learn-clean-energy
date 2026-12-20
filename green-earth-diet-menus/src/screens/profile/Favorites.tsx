import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Heart, Leaf, ShoppingBasket } from 'lucide-react';
import { ARTICLE_BY_ID } from '../../content/articles';
import { getIngredient } from '../../content/ingredients';
import { getAll } from '../../db/db';
import { useLive, useRecipeMap } from '../../lib/hooks';
import { RecipeCard } from '../../components/recipe-bits';
import { Empty, FavoriteButton, Loading, Segmented, TopBar } from '../../components/ui';

type Tab = 'recipe' | 'ingredient' | 'article' | 'grocery-list';

export default function Favorites() {
  const recipes = useRecipeMap();
  const [tab, setTab] = useState<Tab>('recipe');
  const data = useLive(async () => ({ favs: (await getAll('favorites')).sort((a, b) => b.createdAt - a.createdAt), lists: await getAll('groceryLists') }), [], ['favorites', 'groceryLists']);
  const v = data.value;
  if (!v || !recipes) return <main className="screen"><TopBar title="Favorites" fallback="/profile" /><Loading /></main>;
  const of = (k: Tab) => v.favs.filter((f) => f.kind === k);
  const favRecipes = of('recipe').map((f) => recipes[f.refId]).filter(Boolean);
  const favIngs = of('ingredient').map((f) => getIngredient(f.refId)).filter((x): x is NonNullable<typeof x> => !!x);
  const favArts = of('article').map((f) => ARTICLE_BY_ID[f.refId]).filter(Boolean);
  const listById = Object.fromEntries(v.lists.map((l) => [l.id, l]));
  const favLists = of('grocery-list').map((f) => listById[f.refId]).filter(Boolean);

  return (
    <main className="screen">
      <TopBar title="Favorites" fallback="/profile" />
      <Segmented
        label="Favorite type"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'recipe', label: `Recipes ${favRecipes.length}` },
          { value: 'ingredient', label: `Foods ${favIngs.length}` },
          { value: 'article', label: `Reads ${favArts.length}` },
          { value: 'grocery-list', label: `Lists ${favLists.length}` },
        ]}
      />
      <div style={{ marginTop: 14 }}>
        {tab === 'recipe' && (favRecipes.length ? <div className="recipe-grid">{favRecipes.map((r) => <RecipeCard key={r.id} recipe={r} />)}</div> : <Empty icon={<Heart size={28} />} title="No favorite recipes yet" text="Tap the heart on any recipe to keep it here." action={<Link className="btn" to="/recipes">Browse recipes</Link>} />)}
        {tab === 'ingredient' && (favIngs.length ? favIngs.map((i) => (
          <div key={i.id} className="list-item">
            <Link to={`/explore/ingredients/${i.id}`} className="grow row" style={{ textDecoration: 'none', color: 'inherit' }}>
              <span aria-hidden="true" style={{ width: 26, height: 26, borderRadius: '50%', background: i.color, border: '1px solid var(--border)', flexShrink: 0 }} />
              <span className="title">{i.name}</span>
            </Link>
            <FavoriteButton kind="ingredient" refId={i.id} label={i.name} />
          </div>
        )) : <Empty icon={<Leaf size={28} />} title="No favorite ingredients yet" action={<Link className="btn" to="/explore/ingredients">Explore ingredients</Link>} />)}
        {tab === 'article' && (favArts.length ? favArts.map((a) => (
          <div key={a.id} className="list-item">
            <Link to={`/learn/${a.id}`} className="grow" style={{ textDecoration: 'none', color: 'inherit' }}><div className="title">{a.title}</div><div className="sub">{a.minutes} min read</div></Link>
            <FavoriteButton kind="article" refId={a.id} label={a.title} />
          </div>
        )) : <Empty icon={<BookOpen size={28} />} title="No saved articles yet" action={<Link className="btn" to="/learn">Go to Learn</Link>} />)}
        {tab === 'grocery-list' && (favLists.length ? favLists.map((l) => (
          <div key={l.id} className="list-item">
            <Link to={`/grocery/${l.id}`} className="grow" style={{ textDecoration: 'none', color: 'inherit' }}><div className="title">{l.name}</div></Link>
            <FavoriteButton kind="grocery-list" refId={l.id} label={l.name} />
          </div>
        )) : <Empty icon={<ShoppingBasket size={28} />} title="No favorite grocery lists" text="Mark lists you reuse often with the heart on the Grocery screen." action={<Link className="btn" to="/grocery">Open grocery lists</Link>} />)}
      </div>
    </main>
  );
}
