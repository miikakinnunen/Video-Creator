// Diagnostic only: reuse approved lexical correspondence rather than dropping
// numeric measured units or inventing a second number-pronunciation grammar.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve, join } from 'node:path';
import assert from 'node:assert/strict';
import { resolveReconciledSpeechTiming } from '../../../../src/narration/script-word-reconciliation.ts';
import { matchPacingLexicalUnits, pacingLexicalTokens } from '../../../../src/shared/speech-lexical-equivalence.ts';
const original = '/mnt/e/Video_Projects/double-slit-experiment-explained';
const output = resolve('openspec/changes/add-natural-scene-pauses/evidence/double-slit/ctc-evaluation/reference.json');
const timing = JSON.parse(await readFile(resolve('openspec/changes/add-natural-scene-pauses/evidence/double-slit/reconciled-sample-clock/speech-timing.json'), 'utf8'));
const narration = JSON.parse(await readFile(join(original, 'artifacts/narration/active.json'), 'utf8'));
const resolved = resolveReconciledSpeechTiming({ timing, approvedSegments: narration.segments });
assert.equal(resolved.status, 'resolved');
if (resolved.status !== 'resolved') throw new Error('Unresolved script reconciliation');
const reference = resolved.segments.map(segment => {
  const approved = narration.segments.find((s: any) => s.segmentId === segment.segmentId)!;
  const words = segment.phrases.flatMap(p => p.words ?? []);
  const correspondence = matchPacingLexicalUnits({ approvedText: approved.text,
    measuredTexts: words.map(w => w.text), protectedEdges: new Set() });
  assert.equal(correspondence.status, 'matched', segment.segmentId);
  if (correspondence.status !== 'matched') throw new Error('Unmatched approved lexical stream');
  const tokens = pacingLexicalTokens(approved.text);
  let consumed = 0;
  const units = words.map((word, i) => {
    const mapped = correspondence.units[i];
    const text = tokens.slice(Math.max(consumed, mapped.from), mapped.to).join(' ');
    consumed = mapped.to;
    return { wordId: word.wordId, observedText: word.text, approvedReference: text,
      approvedFrom: mapped.from, approvedTo: mapped.to };
  });
  assert.equal(units.map(u => u.approvedReference).filter(Boolean).join(' '), tokens.join(' '));
  return { segmentId: segment.segmentId, units };
});
await mkdir(dirname(output), { recursive: true });
await writeFile(output, JSON.stringify({ purpose: 'Diagnostic approved lexical reference; no timing changes', segments: reference }, null, 2) + '\n');
console.log(`Prepared ${reference.length} complete approved references; original IDs retained.`);
