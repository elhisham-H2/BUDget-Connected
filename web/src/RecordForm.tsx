import { useState, type FormEvent } from 'react';
import { useBudget } from './context';
import { FIELDS, HIDDEN, live, type Field, type Kind, type Records, type Values } from './model';
import { moneyInput, parseMoney } from './money';
import { Dialog } from './ui';

const COLORS = ['7C3AED', 'DB2777', 'DC2626', 'EA580C', 'CA8A04', '16A34A', '0D9488', '2563EB', '64748B'];
/** The local time a transaction happened: now for today, otherwise noon that day. */
export const occurredAt = (date: string, today: string) => (date === today ? new Date() : new Date(`${date}T12:00:00`)).toISOString();

export function RecordForm<K extends Kind>({ kind, record, onClose }: { kind: K; record?: Records[K]; onClose: () => void }) {
  const { t, data, profile, store, summary, today, remove } = useBudget();
  const exp = profile.currencyExponent;
  const fields = FIELDS[kind];
  const old = record as Values | undefined;
  const balance = kind === 'cards' && record ? summary.cardBalances[record.id] ?? 0 : null;

  const [draft, setDraft] = useState<Values>(() => Object.fromEntries(fields.map((f) => {
    let v = old ? old[f.key] : f.initial;
    if (f.key === 'anchorBalanceMinor' && balance !== null) v = balance;
    if (f.key === 'localDate' && !old) v = today;
    if (f.kind === 'money') return [f.key, v === null || (!old && v === 0) ? '' : moneyInput(v as number, exp)];
    if (f.kind === 'percent') return [f.key, !v ? '' : String((v as number) / 100)];
    if (f.kind === 'bool') return [f.key, v];
    return [f.key, v === null ? '' : String(v)];
  })));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (key: string, v: unknown) => { setDraft((d) => ({ ...d, [key]: v })); setErrors(({ [key]: _, ...rest }) => rest); };
  const shown = fields.filter((f) => !f.show || f.show(draft));

  function read(f: Field): { value?: unknown; error?: string } {
    const raw = draft[f.key];
    if (f.kind === 'bool') return { value: raw };
    const s = String(raw ?? '').trim();
    if (f.kind === 'money' || f.kind === 'percent') {
      if (!s && f.initial === 0) return { value: 0 };
      const n = parseMoney(s, f.kind === 'money' ? exp : 2);
      if (n === null) return { error: 'badMoney' };
      return n < (f.min ?? 0) || n > (f.max ?? 9e12) ? { error: 'badRange' } : { value: n };
    }
    if (!s) return f.required ? { error: 'needText' } : { value: null };
    if (f.kind === 'day') { const n = Number(s); return Number.isInteger(n) && n >= f.min! && n <= f.max! ? { value: n } : { error: 'badRange' }; }
    if (f.kind === 'last4') return /^\d{4}$/.test(s) ? { value: s } : { error: 'badDigits' };
    return { value: s };
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const values: Values = {}, bad: Record<string, string> = {};
    for (const f of fields) {
      if (!shown.includes(f)) { values[f.key] = f.initial; continue; }
      const r = read(f);
      if (r.error) bad[f.key] = r.error; else values[f.key] = r.value;
    }
    if (kind === 'bills' && (values.reimbursementMinor as number) > (values.amountMinor as number)) bad.reimbursementMinor = 'badReimburse';
    if (values.type === 'transfer' && values.cardId === values.toCardId) bad.toCardId = 'badTransfer';
    if (Object.keys(bad).length) {
      setErrors(bad);
      (e.currentTarget as HTMLFormElement).querySelector<HTMLElement>(`[name="${fields.find((f) => bad[f.key])!.key}"]`)?.focus();
      return;
    }
    if (kind === 'transactions' && values.localDate !== old?.localDate) values.occurredAt = occurredAt(values.localDate as string, today);
    if (kind === 'cards') {
      if (balance !== null && values.anchorBalanceMinor === balance) delete values.anchorBalanceMinor;
      else values.anchorAt = new Date().toISOString();
    }
    if (record) {
      const changes = Object.fromEntries(Object.entries(values).filter(([k, v]) => v !== old![k] || k === 'anchorBalanceMinor'));
      if (Object.keys(changes).length) store.update(kind, record.id, changes);
    } else store.create(kind, [{ id: crypto.randomUUID(), values: { ...HIDDEN[kind], ...values } }]);
    onClose();
  }

  const control = (f: Field) => {
    const common = { id: f.key, name: f.key, 'aria-invalid': !!errors[f.key], 'aria-describedby': errors[f.key] || f.hint ? `${f.key}-note` : undefined };
    const value = String(draft[f.key] ?? '');
    const change = (e: { target: { value: string } }) => set(f.key, e.target.value);
    switch (f.kind) {
      case 'long': return <textarea {...common} rows={2} maxLength={f.max} value={value} onChange={change} />;
      case 'select': return <select {...common} value={value} onChange={change}>{f.options!.map((o) => <option key={o} value={o}>{t(o === 'card' ? 'byCard' : o)}</option>)}</select>;
      case 'category': return <select {...common} value={value} onChange={change}><option value="">{t('uncategorized')}</option>{live(data.categories).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>;
      case 'card': return <select {...common} value={value} onChange={change}><option value="">{t('none')}</option>{live(data.cards).map((c) => <option key={c.id} value={c.id}>{c.nickname}{c.last4 ? ` ••${c.last4}` : ''}</option>)}</select>;
      case 'date': return <input {...common} type="date" value={value} onChange={change} />;
      case 'text': return <input {...common} maxLength={f.max} value={value} onChange={change} autoComplete="off" />;
      case 'last4': return <input {...common} inputMode="numeric" maxLength={4} value={value} onChange={change} autoComplete="off" />;
      default: return <input {...common} inputMode={f.min! < 0 ? 'text' : 'decimal'} dir="ltr" value={value} onChange={change} autoComplete="off" placeholder={f.kind === 'money' ? moneyInput(0, exp) : f.kind === 'percent' ? '0' : ''} />;
    }
  };

  return (
    <Dialog title={`${t(record ? 'edit' : 'add')} ${t(`one_${kind}`)}`} t={t} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className="fields">
          {shown.map((f) => {
            const label = f.key === 'cardId' && draft.type === 'transfer' ? t('fromCard') : t(f.label);
            if (f.kind === 'bool') return <label key={f.key} className="check"><input type="checkbox" checked={draft[f.key] === true} onChange={(e) => set(f.key, e.target.checked)} />{label}</label>;
            if (f.kind === 'color') return (
              <fieldset key={f.key} className="swatches"><legend>{label}</legend>
                {COLORS.map((c, i) => <input key={c} type="radio" name="color" aria-label={`${label} ${i + 1}`} style={{ background: `#${c}` }} checked={draft.color === c} onChange={() => set('color', c)} />)}
              </fieldset>);
            const note = errors[f.key] ?? f.hint;
            return (
              <div key={f.key} className="field">
                <label htmlFor={f.key}>{label}{!f.required && ['long', 'last4', 'day', 'date'].includes(f.kind) && <small> ({t('optional')})</small>}</label>
                {control(f)}
                {note && <small id={`${f.key}-note`} className={errors[f.key] ? 'error' : ''}>{t(note)}</small>}
              </div>);
          })}
        </div>
        <footer>
          {record && <button type="button" className="danger" onClick={() => { remove(kind, record.id); onClose(); }}>{t('delete')}</button>}
          <span className="grow" />
          <button type="button" onClick={onClose}>{t('cancel')}</button>
          <button type="submit" className="primary">{t('save')}</button>
        </footer>
      </form>
    </Dialog>
  );
}
