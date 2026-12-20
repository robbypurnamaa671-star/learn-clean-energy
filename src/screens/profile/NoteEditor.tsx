import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Star, Trash2 } from 'lucide-react';
import { deleteNote, getNote, saveNote } from '../../db/db';
import type { LearningNote } from '../../db/schema';
import { ConfirmSheet, Loading, TopBar } from '../../components/ui';
import { track } from '../../lib/engine';
import { toast } from '../../components/Toast';
import { formatDate } from '../../lib/util';

export const NOTE_CATEGORIES: { value: LearningNote['category']; label: string }[] = [
  { value: 'note', label: 'Note' },
  { value: 'concept', label: 'Concept' },
  { value: 'observation', label: 'Observation' },
  { value: 'question', label: 'Question' },
  { value: 'fact', label: 'Fact' },
];

export default function NoteEditor() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [loaded, setLoaded] = useState(!id);
  const [existing, setExisting] = useState<LearningNote | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<LearningNote['category']>('note');
  const [topic, setTopic] = useState(params.get('topic') ?? '');
  const [tags, setTags] = useState('');
  const [favorite, setFavorite] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    getNote(id).then((n) => {
      if (!n) {
        nav('/profile/journal', { replace: true });
        return;
      }
      setExisting(n);
      setTitle(n.title);
      setContent(n.content);
      setCategory(n.category);
      setTopic(n.topic);
      setTags(n.tags.join(', '));
      setFavorite(n.favorite);
      setLoaded(true);
    });
  }, [id, nav]);

  if (!loaded) return <Loading />;
  const canSave = title.trim().length > 0 || content.trim().length > 0;

  const save = async () => {
    if (!canSave || saving) return;
    setSaving(true);
    try {
      const { note, created } = await saveNote({ id: existing?.id, title, content, category, topic, tags: tags.split(/[,#]/), favorite });
      if (created) await track('note_create', note.id);
      toast(created ? 'Note saved' : 'Note updated');
      nav('/profile/journal', { replace: true });
    } catch (e) {
      console.error(e);
      toast('Could not save the note. Please try again.');
      setSaving(false);
    }
  };

  return (
    <main className="screen">
      <TopBar
        title={existing ? 'Edit note' : 'New note'}
        fallback="/profile/journal"
        actions={
          <>
            <button className={`icon-btn ${favorite ? 'active' : ''}`} aria-pressed={favorite} aria-label={favorite ? 'Remove from favorites' : 'Mark as favorite'} onClick={() => setFavorite(!favorite)}>
              <Star size={20} fill={favorite ? 'var(--amber)' : 'none'} color={favorite ? 'var(--amber)' : 'currentColor'} />
            </button>
            {existing && <button className="icon-btn" aria-label="Delete note" onClick={() => setConfirmDelete(true)}><Trash2 size={20} /></button>}
          </>
        }
      />
      {existing && <p className="tiny muted">Created {formatDate(existing.createdAt)} · Updated {formatDate(existing.updatedAt)}</p>}
      <label className="field"><span>Title</span><input className="input" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="What did you learn?" /></label>
      <div className="field">
        <span className="field-label">Category</span>
        <div className="chips" style={{ flexWrap: 'wrap' }}>
          {NOTE_CATEGORIES.map((c) => <button key={c.value} className={`chip ${category === c.value ? 'active' : ''}`} onClick={() => setCategory(c.value)}>{c.label}</button>)}
        </div>
      </div>
      <label className="field"><span>Content</span><textarea className="textarea" value={content} maxLength={20000} onChange={(e) => setContent(e.target.value)} placeholder="Write your note, observation or question…" /></label>
      <label className="field"><span>Related topic (optional)</span><input className="input" value={topic} maxLength={60} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Solar energy" /></label>
      <label className="field"><span>Tags (optional, separated by commas)</span><input className="input" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="e.g. batteries, exam" /></label>
      <div className="sticky-actions">
        <button className="btn block" disabled={!canSave || saving} onClick={save}>{saving ? 'Saving…' : 'Save note'}</button>
      </div>
      <ConfirmSheet open={confirmDelete} title="Delete this note?" text="This cannot be undone." confirmLabel="Delete" danger onCancel={() => setConfirmDelete(false)} onConfirm={async () => { if (existing) await deleteNote(existing.id); setConfirmDelete(false); toast('Note deleted'); nav('/profile/journal', { replace: true }); }} />
    </main>
  );
}
