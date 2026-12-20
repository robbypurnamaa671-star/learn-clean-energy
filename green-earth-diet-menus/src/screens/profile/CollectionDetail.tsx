import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Pencil, Trash2, X } from 'lucide-react';
import { ARTICLE_BY_ID } from '../../content/articles';
import { getIngredient } from '../../content/ingredients';
import { getOne } from '../../db/db';
import { useLive, useRecipeMap } from '../../lib/hooks';
import { deleteCollection, toggleInCollection } from '../../services/misc';
import { RecipeCard } from '../../components/recipe-bits';
import { ConfirmSheet, Empty, Loading, TopBar } from '../../components/ui';
import { reportError, toast } from '../../components/Toast';
import { CollectionForm } from './Collections';

export default function CollectionDetail() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const recipes = useRecipeMap();
  const col = useLive(() => getOne('collections', id), [id], ['collections']);
  const [edit, setEdit] = useState(false);
  const [del, setDel] = useState(false);
  if (col.loading && !col.value) return <main className="screen"><TopBar title="Collection" fallback="/collections" /><Loading /></main>;
  const c = col.value;
  if (!c) return <main className="screen"><TopBar title="Collection" fallback="/collections" /><Empty title="Collection not found" action={<Link className="btn" to="/collections">All collections</Link>} /></main>;
  const rs = c.items.filter((i) => i.kind === 'recipe').map((i) => recipes?.[i.refId]).filter((x): x is NonNullable<typeof x> => !!x);
  const missing = recipes ? c.items.filter((i) => i.kind === 'recipe' && !recipes[i.refId]) : [];
  const arts = c.items.filter((i) => i.kind === 'article').map((i) => ARTICLE_BY_ID[i.refId]).filter(Boolean);
  const ings = c.items.filter((i) => i.kind === 'ingredient').map((i) => getIngredient(i.refId)).filter((x): x is NonNullable<typeof x> => !!x);
  const removeItem = async (kind: 'recipe' | 'article' | 'ingredient', refId: string) => {
    try {
      await toggleInCollection(c.id, kind, refId);
      toast('Removed from collection');
    } catch (e) {
      reportError(e);
    }
  };

  return (
    <main className="screen">
      <TopBar
        title={c.name}
        fallback="/collections"
        actions={
          <div className="row" style={{ gap: 4 }}>
            <button className="icon-btn" aria-label="Edit collection" onClick={() => setEdit(true)}><Pencil size={18} /></button>
            <button className="icon-btn" aria-label="Delete collection" onClick={() => setDel(true)}><Trash2 size={18} /></button>
          </div>
        }
      />
      {c.description && <p className="small muted">{c.description}</p>}
      {c.items.length === 0 ? (
        <Empty title="This collection is empty" text="Use the folder button on a recipe, article or ingredient to add it here." action={<Link className="btn" to="/recipes">Browse recipes</Link>} />
      ) : (
        <>
          {rs.length > 0 && (
            <section className="section">
              <div className="section-head"><h2>Recipes</h2><span className="small muted">{rs.length}</span></div>
              <div className="recipe-grid">
                {rs.map((r) => (
                  <div key={r.id} style={{ position: 'relative' }}>
                    <RecipeCard recipe={r} />
                    <button className="icon-btn" style={{ position: 'absolute', top: 6, left: 6, background: 'var(--surface)' }} aria-label={`Remove ${r.name} from collection`} onClick={() => removeItem('recipe', r.id)}><X size={16} /></button>
                  </div>
                ))}
              </div>
            </section>
          )}
          {missing.length > 0 && (
            <p className="small muted">{missing.length} recipe{missing.length === 1 ? ' was' : 's were'} deleted. <button className="link-btn" onClick={async () => { for (const m of missing) await removeItem('recipe', m.refId); }}>Clean up</button></p>
          )}
          {arts.length > 0 && (
            <section className="section">
              <div className="section-head"><h2>Articles</h2></div>
              {arts.map((a) => (
                <div key={a.id} className="list-item">
                  <Link to={`/learn/${a.id}`} className="grow" style={{ textDecoration: 'none', color: 'inherit' }}><div className="title">{a.title}</div><div className="sub">{a.minutes} min read</div></Link>
                  <button className="icon-btn" aria-label={`Remove ${a.title} from collection`} onClick={() => removeItem('article', a.id)}><X size={16} /></button>
                </div>
              ))}
            </section>
          )}
          {ings.length > 0 && (
            <section className="section">
              <div className="section-head"><h2>Ingredients</h2></div>
              {ings.map((i) => (
                <div key={i.id} className="list-item">
                  <Link to={`/explore/ingredients/${i.id}`} className="grow" style={{ textDecoration: 'none', color: 'inherit' }}><div className="title">{i.name}</div></Link>
                  <button className="icon-btn" aria-label={`Remove ${i.name} from collection`} onClick={() => removeItem('ingredient', i.id)}><X size={16} /></button>
                </div>
              ))}
            </section>
          )}
        </>
      )}
      {edit && <CollectionForm collection={c} onClose={() => setEdit(false)} />}
      <ConfirmSheet open={del} title="Delete this collection?" text="Only the collection is deleted. The recipes, articles and ingredients in it stay in the app." confirmLabel="Delete" danger onCancel={() => setDel(false)} onConfirm={async () => { setDel(false); try { await deleteCollection(c.id); toast('Collection deleted'); nav('/collections', { replace: true }); } catch (e) { reportError(e); } }} />
    </main>
  );
}
