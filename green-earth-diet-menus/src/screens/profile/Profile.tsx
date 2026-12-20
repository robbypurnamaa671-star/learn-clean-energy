import { Link } from 'react-router-dom';
import { Activity, BookOpen, Calculator, ChefHat, ChevronRight, Database, Droplet, FolderHeart, Heart, Info, Leaf, Recycle, Refrigerator, Settings as Cog, SlidersHorizontal, Sparkles, Trophy, Wallet } from 'lucide-react';
import { getDB } from '../../db/db';
import { useLive } from '../../lib/hooks';
import { DIET_LABEL } from '../../lib/suggest';
import { getProfile } from '../../services/misc';
import { Loading } from '../../components/ui';

export default function Profile() {
  const data = useLive(async () => {
    const db = await getDB();
    const [profile, cooked, planned, favs, cols, custom, read] = await Promise.all([
      getProfile(),
      db.count('cooked'),
      db.getAll('plannedMeals'),
      db.count('favorites'),
      db.count('collections'),
      db.count('customRecipes'),
      db.getAll('articleProgress'),
    ]);
    return { profile, cooked, daysPlanned: new Set(planned.map((p) => p.date)).size, favs, cols, custom, read: read.filter((r) => r.completed).length };
  }, []);
  const v = data.value;
  if (!v) return <main className="screen"><Loading /></main>;
  const name = v.profile.displayName.trim();

  const Row = ({ to, icon: Icon, label, sub }: { to: string; icon: typeof Leaf; label: string; sub?: string }) => (
    <Link to={to} className="list-item">
      <Icon size={20} color="var(--primary)" />
      <div className="grow"><div className="title">{label}</div>{sub && <div className="sub">{sub}</div>}</div>
      <ChevronRight size={18} color="var(--text-2)" />
    </Link>
  );

  return (
    <main className="screen">
      <div className="brand-hello">
        <div className="avatar" aria-hidden="true">{name ? name[0].toUpperCase() : <Leaf size={22} />}</div>
        <div className="grow">
          <h1>{name || 'Your profile'}</h1>
          <div className="small muted">{v.profile.diets.map((d) => DIET_LABEL[d]).join(', ') || 'No eating style set'}</div>
        </div>
      </div>
      <div className="grid-3" style={{ marginBottom: 14 }}>
        <div className="stat"><div className="num">{v.cooked}</div><div className="lbl">Meals cooked</div></div>
        <div className="stat"><div className="num">{v.daysPlanned}</div><div className="lbl">Days planned</div></div>
        <div className="stat"><div className="num">{v.read}</div><div className="lbl">Articles read</div></div>
      </div>

      <section className="section">
        <div className="cat-head"><span>You</span></div>
        <Row to="/profile/preferences" icon={SlidersHorizontal} label="Food preferences" sub="Eating style, allergies, favorite and avoided ingredients" />
        <Row to="/favorites" icon={Heart} label="Favorites" sub={`${v.favs} saved`} />
        <Row to="/collections" icon={FolderHeart} label="Collections" sub={`${v.cols} collection${v.cols === 1 ? '' : 's'}`} />
        <Row to="/recipes?own=1" icon={ChefHat} label="My recipes" sub={`${v.custom} created`} />
        <Row to="/challenges" icon={Trophy} label="Challenges & achievements" />
      </section>

      <section className="section">
        <div className="cat-head"><span>Track</span></div>
        <Row to="/nutrition" icon={Activity} label="Nutrition tracker" />
        <Row to="/water" icon={Droplet} label="Water tracker" />
        <Row to="/kitchen" icon={Refrigerator} label="Kitchen inventory" />
        <Row to="/waste" icon={Recycle} label="Food waste tracker" />
        <Row to="/budget" icon={Wallet} label="Budget & expenses" />
      </section>

      <section className="section">
        <div className="cat-head"><span>Explore</span></div>
        <Row to="/suggestions" icon={Sparkles} label="Meal suggestions" />
        <Row to="/prep" icon={ChefHat} label="Meal prep assistant" />
        <Row to="/learn" icon={BookOpen} label="Learn about sustainable food" />
        <Row to="/explore/ingredients" icon={Leaf} label="Ingredient explorer" />
        <Row to="/calculators" icon={Calculator} label="Calculators" />
      </section>

      <section className="section">
        <div className="cat-head"><span>App</span></div>
        <Row to="/settings" icon={Cog} label="Settings" sub="Units, currency, region, reminders, theme" />
        <Row to="/backup" icon={Database} label="Backup & export" sub="Save or restore your data, export CSV" />
        <Row to="/about" icon={Info} label="About & privacy" />
      </section>
    </main>
  );
}
