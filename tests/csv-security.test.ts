import test from 'node:test';
import assert from 'node:assert/strict';
import { csvCell, inquiriesToCSV } from '../src/lib/utils.ts';
test('quotes, commas and newlines are escaped', () => {
  assert.equal(csvCell('a,"b"\nc'), '"a,""b""\nc"');
});
test('spreadsheet formula prefixes are neutralized', () => {
  for (const value of ['=1+1', '+923001234567', '-1', '@SUM(1)', '  =1', '\ttext', '\rtext', '＝1']) {
    assert.equal(csvCell(value), '"' + "'" + value + '"');
  }
});
test('ordinary text is preserved', () => {
  assert.equal(csvCell('Alfaisal'), '"Alfaisal"');
  assert.equal(csvCell(null), '""');
});
test('inquiry export uses protection for every field', () => {
  const csv = inquiriesToCSV([{ fullName: 'A, "B"', businessName: '=1', phone: '+923001234567', email: 'a@example.com', message: 'He said "hi"' }]);
  assert.ok(csv.includes('"A, ""B"""'));
  assert.ok(csv.includes('"\'=1"'));
  assert.ok(csv.includes('"He said ""hi"""'));
});
