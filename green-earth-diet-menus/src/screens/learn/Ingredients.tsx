import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Leaf, Search } from 'lucide-react';
import { INGREDIENTS } from '../../content/ingredients';
import { INGREDIENT_GROUP_LABEL, type IngredientGroup } from '../../content/types';
import { useLive } from '../../lib/hooks';
import { currentSeason, inSeasonNow, SEASON_LABEL } from '../../lib/seasons';
import { useSettings } from '../../lib/settings';
import { listFavorites } from '../../services/recipes';
import { Empty, TopBar } from '../../components/ui';

const GROUPS = Object.keys(INGREDIENT_GROUP_LABEL) as IngredientGroup[];
type Filter = IngredientGroup | 'all' | 'season' | 'saved';

export default function Ingredients() {
  const s = useSettings();
  const [q, setQ] = useState('');
  const [f, setF] = useState<Filter>('all');
  const favs = useLive(async () => new Set((await listFavorites('ingredient')).map((x) => x.refId)), [], ['favorites']).value ?? new Set<string>();
  const cur = currentSeason(s.region);
  const term = q.trim().toLowerCase();
  const list = INGREDIENTS.filter((i) => i.id !== 'water')
    .filter((i) => {
      if (f === 'season') return inSeasonNow(i, s.region);
      if (f === 'saved') return favs.has(i.id);
      return f === 'all' || i.group === f;
    })
    .filter((i) => !term || i.name.toLowerCase().includes(term) || i.aliases?.some((a) => a.includes(term)))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <main className="screen">
      <TopBar title="Ingredient explorer" />
      <div className="search"><Search size={18} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search ingredients" aria-label="Search ingredients" /></div>
      <div className="chips" style={{ marginBottom: 12 }}>
        <button className={`chip ${f === 'all' ? 'active' : ''}`} onClick={() => setF('all')}>All</button>
        {cur && <button className={`chip ${f === 'season' ? 'active' : ''}`} onClick={() => setF('season')}>In season ({SEASON_LABEL[cur].toLowerCase()})</button>}
        <button className={`chip ${f === 'saved' ? 'active' : ''}`} onClick={() => setF('saved')}>Favorites</button>
        {GROUPS.map((g) => <button key={g} className={`chip ${f === g ? 'active' : ''}`} onClick={() => setF(g)}>{INGREDIENT_GROUP_LABEL[g]}</button>)}
      </div>
      {f === 'season' && <p className="tiny muted">Based on typical harvest times for your region setting. Local seasons vary, so check what your market has.</p>}
      {list.length === 0 ? (
        <Empty icon={<Leaf size={28} />} title={f === 'saved' ? 'No favorite ingredients yet' : 'Nothing matches'} text={f === 'saved' ? 'Tap the heart on an ingredient to keep it here.' : 'Try another search or group.'} />
      ) : list.map((i) => (
        <Link key={i.id} to={`/explore/ingredients/${i.id}`} className="list-item">
          <span aria-hidden="true" style={{ width: 28, height: 28, borderRadius: '50%', background: i.color, border: '1px solid var(--border)', flexShrink: 0 }} />
          <div className="grow">
            <div className="title">{i.name}</div>
            <div className="sub">{INGREDIENT_GROUP_LABEL[i.group]} · {Math.round(i.n.kcal)} kcal / 100 g · {i.n.protein} g protein</div>
          </div>
          {favs.has(i.id) && <Heart size={16} fill="var(--danger)" color="var(--danger)" aria-label="Favorite" />}
        </Link>
      ))}
    </main>
  );
}
