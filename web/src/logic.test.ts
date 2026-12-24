import { describe, expect, it, test } from 'vitest';
import { summarize, type CalcData } from '../../shared/calc/calc.mjs';
import cases from '../../shared/test-cases.json';
import { guessMapping, identify, importId, parseCsv, parseDate, readRows } from './csv';
import { allWords } from './i18n';
import { FIELDS } from './model';
import { moneyInput, parseMoney } from './money';

for (const c of cases.cases) test(`shared case: ${c.name}`, () => expect(summarize(c.data as unknown as CalcData, c.today)).toEqual(c.expected));

describe('money', () => {
  it.each([['12.50', 2, 1250], ['$1,234.50', 2, 123450], ['CA$1,234.50', 2, 123450], ['-5', 2, -500], ['-$5.10', 2, -510], ['(12.00)', 2, -1200], ['.5', 2, 50], ['18.450', 3, 18450], ['OMR 5.2', 3, 5200], ['100', 0, 100], ['12.500', 2, 1250], ['١٢٫٥', 2, 1250], ['0', 2, 0]])('%s', (s, e, n) => expect(parseMoney(s, e)).toBe(n));
  it.each(['', 'abc', '1.2.3', '12.345', '1,23', '12,50', '--5', '99999999999999'])('rejects "%s"', (s) => expect(parseMoney(s, 2)).toBeNull());
  it('round-trips', () => { for (const n of [0, 5, -5, 99, 123456, -100]) for (const e of [0, 2, 3]) expect(parseMoney(moneyInput(n, e), e)).toBe(n); });
});
describe('csv', () => {
  const load = (s: string) => { const r = parseCsv(s), m = guessMapping(r); return { m, ...readRows(r, m, 2) }; };
  it('reads quotes, commas and line breaks', () => expect(parseCsv('\uFEFFa,b\r\n"x, ""y""","1\n2"\r\n\r\n')).toEqual([['a', 'b'], ['x, "y"', '1\n2']]));
  it('reads a signed amount column', () => expect(load('Date,Description,Amount\n2026-03-01,Cafe,-4.50\n2026-03-02,Pay,1000').rows.map((r) => r.amount)).toEqual([-450, 100000]));
  it('reads separate debit and credit columns', () => expect(load('Transaction Date,Details,Debit,Credit\n03/14/2026,Cafe,4.50,\n03/15/2026,Pay,,1000').rows).toMatchObject([{ date: '2026-03-14', amount: -450 }, { amount: 100000 }]));
  it('detects a missing header row and day-first dates', () => { const r = load('25/03/2026,Cafe,4.50'); expect(r.m).toMatchObject({ header: false, date: 0, order: 'dmy' }); });
  it('reports rows it can\'t read', () => expect(load('Date,Description,Amount\nbad,x,1\n2026-02-30,x,1\n2026-02-28,x,1').bad).toEqual([2, 3]));
  it('rejects impossible dates', () => expect(parseDate('02/30/2026', 'mdy')).toBeNull());
  it('gives repeat imports the same IDs, and identical rows different ones', async () => {
    const rows = [1, 2].map((line) => ({ line, date: '2026-03-01', description: 'Cafe', amount: -450 }));
    const [a, b] = [await identify('u', null, rows), await identify('u', null, rows)];
    expect(a).toEqual(b); expect(a[0].id).not.toBe(a[1].id);
    expect(a[0].id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect((await identify('someone else', null, rows))[0].id).not.toBe(a[0].id);
  });
  it('matches a standard UUIDv5', async () => expect(await importId('uid', 'ref')).toBe('92e4140e-cf86-503a-96c4-3951ceb1ad7b'));
});
test('every form label has English and Arabic text', () => {
  for (const f of Object.values(FIELDS).flat()) for (const k of [f.label, ...(f.options ?? []), ...(f.hint ? [f.hint] : [])]) expect(allWords[k]?.every(Boolean), k).toBe(true);
});
