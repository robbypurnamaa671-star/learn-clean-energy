import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderHeart, Plus } from 'lucide-react';
import type { UserCollection } from '../../db/schema';
import { useLive } from '../../lib/hooks';
import { listCollections, saveCollection, STARTER_COLLECTIONS } from '../../services/misc';
import { Empty, Loading, Sheet, TextField, TopBar } from '../../components/ui';
import { reportError, toast } from '../../components/Toast';

export default function Collections() {
  const cols = useLive(listCollections, [], ['collections']);
  const [edit, setEdit] = useState<UserCollection | 'new' | null>(null);
  const list = cols.value ?? [];
  const missingStarters = STARTER_COLLECTIONS.filter((s) => !list.some((c) => c.name.toLowerCase() === s.name.toLowerCase()));
  return (
    <main className="screen">
      <TopBar title="Collections" fallback="/profile" actions={<button className="icon-btn" aria-label="New collection" onClick={() => setEdit('new')}><Plus size={20} /></button>} />
      <p className="small muted">Group recipes, articles and ingredients your way. Add items with the folder button on any recipe, article or ingredient.</p>
      {!cols.value ? <Loading /> : list.length === 0 ? (
        <Empty icon={<FolderHeart size={28} />} title="No collections yet" text="Create your own, or start with a few suggestions." action={<button className="btn" onClick={() => setEdit('new')}>New collection</button>} />
      ) : list.map((c) => (
        <Link key={c.id} to={`/collections/${c.id}`} className="list-item">
          <FolderHeart size={20} color="var(--primary)" />
          <div className="grow"><div className="title">{c.name}</div><div className="sub">{c.items.length} item{c.items.length === 1 ? '' : 's'}{c.description ? ` · ${c.description}` : ''}</div></div>
        </Link>
      ))}
      {cols.value && missingStarters.length > 0 && (
        <section className="section">
          <div className="section-head"><h2>Suggested collections</h2></div>
          <div className="chips">
            {missingStarters.map((s) => (
              <button key={s.name} className="chip" onClick={async () => { try { await saveCollection(s); toast(`Created ${s.name}`); } catch (e) { reportError(e); } }}><Plus size={14} /> {s.name}</button>
            ))}
          </div>
        </section>
      )}
      {edit && <CollectionForm collection={edit === 'new' ? null : edit} onClose={() => setEdit(null)} />}
    </main>
  );
}

export function CollectionForm({ collection, onClose }: { collection: UserCollection | null; onClose: () => void }) {
  const [name, setName] = useState(collection?.name ?? '');
  const [desc, setDesc] = useState(collection?.description ?? '');
  const [err, setErr] = useState<string | undefined>();
  return (
    <Sheet open onClose={onClose} title={collection ? 'Edit collection' : 'New collection'}>
      <TextField label="Name" value={name} onChange={(v) => { setName(v); setErr(undefined); }} required max={50} error={err} placeholder="e.g. Sunday dinners" />
      <TextField label="Description" value={desc} onChange={setDesc} max={140} />
      <button
        className="btn block"
        disabled={!name.trim()}
        onClick={async () => {
          try {
            await saveCollection({ id: collection?.id, name, description: desc });
            toast(collection ? 'Collection updated' : 'Collection created');
            onClose();
          } catch (e) {
            setErr(e instanceof Error ? e.message : 'Could not save.');
          }
        }}
      >
        Save
      </button>
    </Sheet>
  );
}
