import { useState } from 'react';
import { Download, Pencil, Plus, Receipt, Settings2 } from 'lucide-react';
import { getAll } from '../../db/db';
import { EXPENSE_CATEGORY_LABEL, type Expense, type ExpenseCategory } from '../../db/schema';
import { addDays, dayKey, fmtDay, startOfMonth, startOfWeek, daysInMonth, addMonths } from '../../lib/dates';
import { useLive } from '../../lib/hooks';
import { money, setSettings, useSettings } from '../../lib/settings';
import { parseNum } from '../../lib/units';
import { shareTextFile } from '../../lib/platform';
import { expensesCsv } from '../../lib/exports';
import { deleteExpense, inRange, listExpenses, saveExpense, sumAmount } from '../../services/tracking';
import { BarChart, ConfirmSheet, DateField, Empty, KV, Loading, Notice, NumberField, ProgressBar, SelectField, Sheet, TextField, TopBar } from '../../components/ui';
import { reportError, toast } from '../../components/Toast';

export default function Budget() {
  const s = useSettings();
  const today = dayKey();
  const data = useLive(async () => ({ expenses: await listExpenses(), meals: await getAll('plannedMeals') }), [], ['expenses', 'plannedMeals']);
  const [edit, setEdit] = useState<Expense | 'new' | null>(null);
  const [budgetOpen, setBudgetOpen] = useState(false);

  if (!data.value) return <main className="screen"><TopBar title="Food budget" fallback="/grocery" /><Loading /></main>;
  const { expenses, meals } = data.value;
  const wk = startOfWeek(today, s.weekStart);
  const mo = startOfMonth(today);
  const moEnd = addDays(mo, daysInMonth(today) - 1);
  const week = sumAmount(inRange(expenses, wk, addDays(wk, 6)));
  const month = sumAmount(inRange(expenses, mo, moEnd));
  const total = sumAmount(expenses);
  const weeks = Array.from({ length: 8 }, (_, i) => addDays(wk, (i - 7) * 7));
  const monthMeals = meals.filter((m) => m.date >= mo && m.date <= moEnd).reduce((n, m) => n + m.servings, 0);
  const monthExp = inRange(expenses, mo, moEnd).filter((e) => e.category !== 'eating-out');
  const perMeal = monthMeals >= 10 && monthExp.length >= 1 ? sumAmount(monthExp) / monthMeals : null;
  const months = Array.from({ length: 6 }, (_, i) => addMonths(mo, i - 5));

  return (
    <main className="screen">
      <TopBar title="Food budget" fallback="/grocery" actions={<button className="icon-btn" aria-label="Budget settings" onClick={() => setBudgetOpen(true)}><Settings2 size={19} /></button>} />
      <div className="grid-2">
        <BudgetCard label="This week" spent={week} budget={s.budgetWeekly} />
        <BudgetCard label={fmtDay(mo, { month: 'long' })} spent={month} budget={s.budgetMonthly} />
      </div>
      {!s.budgetWeekly && !s.budgetMonthly && <button className="btn outline block" style={{ marginTop: 10 }} onClick={() => setBudgetOpen(true)}>Set a weekly or monthly budget</button>}

      <section className="section card">
        <h2 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: 6 }}>Spending trend (last 8 weeks)</h2>
        {expenses.length ? (
          <BarChart label="Weekly grocery spending" goal={s.budgetWeekly} data={weeks.map((w) => ({ label: fmtDay(w, { day: 'numeric', month: 'numeric' }), title: `Week of ${fmtDay(w)}`, value: sumAmount(inRange(expenses, w, addDays(w, 6))) }))} format={(v) => (v >= 1000 ? `${Math.round(v / 100) / 10}k` : String(Math.round(v)))} />
        ) : <p className="small muted">Log your grocery receipts to see trends here.</p>}
        <div style={{ marginTop: 10 }}>
          <KV k="All recorded spending" v={money(total)} />
          {months.map((m) => <KV key={m} k={fmtDay(m, { month: 'long', year: 'numeric' })} v={money(sumAmount(inRange(expenses, m, addDays(m, daysInMonth(m) - 1))))} />).slice(-3)}
          <KV k="Average cost per planned serving (this month)" v={perMeal !== null ? money(perMeal) : 'Needs more data'} />
          {s.budgetPerMeal ? <KV k="Your per-meal budget" v={money(s.budgetPerMeal)} /> : null}
        </div>
        <Notice>Per-serving cost = this month's grocery spending (excluding eating out) ÷ servings planned this month. Shown once you have at least 10 planned servings and one expense. It is a rough guide, since not everything you buy is eaten in planned meals.</Notice>
      </section>

      <section className="section">
        <div className="section-head"><h2>Expenses</h2>
          <button className="link-btn" disabled={!expenses.length} onClick={async () => { try { const r = await shareTextFile('green-earth-expenses.csv', await expensesCsv(s.currency), 'text/csv'); if (r !== 'cancelled') toast('Expenses exported'); } catch (e) { reportError(e); } }}><Download size={14} /> CSV</button>
        </div>
        {expenses.length === 0 ? (
          <Empty icon={<Receipt size={28} />} title="No expenses yet" text="Record grocery receipts to track spending against your budget. Amounts are only what you enter." action={<button className="btn" onClick={() => setEdit('new')}>Add expense</button>} />
        ) : expenses.slice(0, 100).map((e) => (
          <button key={e.id} className="list-item" onClick={() => setEdit(e)}>
            <div className="thumb"><Receipt size={22} /></div>
            <div className="grow">
              <div className="title">{e.store || EXPENSE_CATEGORY_LABEL[e.category]}</div>
              <div className="sub">{fmtDay(e.date)} · {EXPENSE_CATEGORY_LABEL[e.category]}{e.items ? ` · ${e.items.slice(0, 50)}` : ''}</div>
            </div>
            <b>{money(e.amount)}</b>
            <Pencil size={15} color="var(--text-3)" />
          </button>
        ))}
      </section>
      <button className="fab" aria-label="Add expense" onClick={() => setEdit('new')}><Plus size={26} /></button>
      {edit && <ExpenseSheet item={edit === 'new' ? null : edit} onClose={() => setEdit(null)} />}
      <BudgetSheet open={budgetOpen} onClose={() => setBudgetOpen(false)} />
    </main>
  );
}

function BudgetCard({ label, spent, budget }: { label: string; spent: number; budget: number | null }) {
  const left = budget !== null ? budget - spent : null;
  return (
    <div className="card">
      <div className="small bold muted">{label}</div>
      <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>{money(spent)}</div>
      {budget !== null ? (
        <>
          <div className={`tiny ${left! < 0 ? 'danger-text' : 'muted'}`}>{left! >= 0 ? `${money(left)} left of ${money(budget)}` : `${money(-left!)} over ${money(budget)}`}</div>
          <div style={{ marginTop: 6 }}><ProgressBar value={(spent / Math.max(1, budget)) * 100} label={`${label} budget used`} /></div>
        </>
      ) : <div className="tiny muted">No budget set</div>}
    </div>
  );
}

function BudgetSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useSettings();
  const [w, setW] = useState(s.budgetWeekly?.toString() ?? '');
  const [m, setM] = useState(s.budgetMonthly?.toString() ?? '');
  const [p, setP] = useState(s.budgetPerMeal?.toString() ?? '');
  const ok = [w, m, p].every((v) => v.trim() === '' || (parseNum(v) !== null && parseNum(v)! >= 0));
  return (
    <Sheet open={open} onClose={onClose} title="Budgets">
      <p className="small muted">All optional. Amounts in {s.currency} (change currency in Settings).</p>
      <NumberField label="Weekly grocery budget" value={w} onChange={setW} unit={s.currency} />
      <NumberField label="Monthly grocery budget" value={m} onChange={setM} unit={s.currency} />
      <NumberField label="Budget per meal" value={p} onChange={setP} unit={s.currency} />
      <button className="btn block" disabled={!ok} onClick={() => { setSettings({ budgetWeekly: parseNum(w), budgetMonthly: parseNum(m), budgetPerMeal: parseNum(p) }); toast('Budgets saved'); onClose(); }}>Save</button>
    </Sheet>
  );
}

function ExpenseSheet({ item, onClose }: { item: Expense | null; onClose: () => void }) {
  const s = useSettings();
  const [date, setDate] = useState(item?.date ?? dayKey());
  const [store, setStore] = useState(item?.store ?? '');
  const [items, setItems] = useState(item?.items ?? '');
  const [amount, setAmount] = useState(item ? String(item.amount) : '');
  const [cat, setCat] = useState<ExpenseCategory>(item?.category ?? 'groceries');
  const [notes, setNotes] = useState(item?.notes ?? '');
  const [del, setDel] = useState(false);
  const a = parseNum(amount);
  const valid = !!date && a !== null && a >= 0 && a < 1e9;
  return (
    <Sheet open onClose={onClose} title={item ? 'Edit expense' : 'Add expense'}>
      <DateField label="Purchase date" value={date} onChange={setDate} required max={dayKey()} />
      <NumberField label="Total amount" value={amount} onChange={setAmount} unit={s.currency} required />
      <TextField label="Store" value={store} onChange={setStore} max={120} />
      <SelectField label="Category" value={cat} onChange={setCat} options={(Object.keys(EXPENSE_CATEGORY_LABEL) as ExpenseCategory[]).map((c) => ({ value: c, label: EXPENSE_CATEGORY_LABEL[c] }))} />
      <TextField label="Items purchased" value={items} onChange={setItems} multiline max={2000} placeholder="e.g. vegetables, oats, tofu" />
      <TextField label="Notes" value={notes} onChange={setNotes} max={500} />
      <button className="btn block" disabled={!valid} onClick={async () => { try { await saveExpense({ id: item?.id, createdAt: item?.createdAt, date, store: store.trim(), items: items.trim(), amount: Math.round(a! * 100) / 100, category: cat, notes: notes.trim() }); toast(item ? 'Expense updated' : 'Expense added'); onClose(); } catch (e) { reportError(e); } }}>Save</button>
      {item && <button className="btn ghost block danger-text" style={{ marginTop: 8 }} onClick={() => setDel(true)}>Delete expense</button>}
      <ConfirmSheet open={del} title="Delete expense?" text="This expense record will be removed." confirmLabel="Delete" danger onCancel={() => setDel(false)} onConfirm={async () => { if (item) await deleteExpense(item.id).catch(reportError); setDel(false); onClose(); }} />
    </Sheet>
  );
}
