/** Original UTF-16 lexical ranges. Normalize token content, never the string
 * whose offsets are returned; combining marks belong to their original word. */
export function speechLexicalSpans(text: string): readonly { readonly text: string; readonly start: number; readonly end: number }[] {
  return [...text.matchAll(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*(?:['’][\p{L}\p{N}][\p{L}\p{N}\p{M}]*)*/gu)]
    .map(m => ({ text: m[0].normalize("NFKC").toLowerCase().replaceAll("’", "'"), start: m.index!, end: m.index! + m[0].length }));
}
