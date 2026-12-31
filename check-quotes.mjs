// Checks every quoted excerpt in questions.js against the pinned manifesto, line by line.
import {readFileSync} from 'node:fs';
const [questionsPath, manifestoPath] = process.argv.slice(2);
const lines = readFileSync(manifestoPath, 'utf8').split('\n');
globalThis.window = {};
new Function(readFileSync(questionsPath, 'utf8'))();
const all = [];
for (const q of window.MOCK_SURVEY_QUESTIONS) {
  for (const [ln, en] of q.quotes) all.push([q.id, ln, en]);
  for (const g of q.src || []) for (const [ln, , en] of g.items) all.push([q.id, ln, en]);
}
let bad = 0;
for (const [q, ln, en] of all) {
  const line = lines[ln - 1] || '';
  const pieces = en.split('…').map(s => s.trim()).filter(Boolean);
  const ok = pieces.every(p => line.includes(p));
  const raw = line.trim(), body = raw.replace(/^(-|[ivx]+\.|[a-z]\.|\d+\.)\s+/, '');
  // A line that starts mid-sentence (lowercase) may show a leading ellipsis for the earlier part.
  const startsCut = !(body.startsWith(pieces[0]) || raw.startsWith(pieces[0])) || /^[a-z]/.test(raw) && en.trimStart().startsWith('…');
  const endsCut = !raw.endsWith(pieces[pieces.length - 1]);
  const ellOk = startsCut === en.trimStart().startsWith('…') && endsCut === en.trimEnd().endsWith('…');
  if (!ok || !ellOk) { bad++; console.log(`${q} L${ln}: ${ok ? 'ellipsis' : 'TEXT'} mismatch\n  line: ${JSON.stringify(line)}\n  got:  ${JSON.stringify(en)}`); }
}
console.log(`${all.length} excerpts in ${window.MOCK_SURVEY_QUESTIONS.length} questions, ${bad} problems`);
process.exit(bad ? 1 : 0);