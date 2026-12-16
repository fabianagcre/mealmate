export function normalizeText(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function variants(word: string): string[] {
  const out = [word];
  if (word.endsWith('es')) out.push(word.slice(0, -2));
  if (word.endsWith('s')) out.push(word.slice(0, -1));
  return out;
}

/** Palabras de un nombre de producto, con singulares simples ("huevos" → "huevo"). */
export function tokens(s: string): Set<string> {
  const set = new Set<string>();
  for (const w of normalizeText(s).split(' ')) for (const v of variants(w)) if (v) set.add(v);
  return set;
}

/** Una frase coincide si todas sus palabras están en el nombre. */
export function matchesPhrase(nameTokens: Set<string>, phrase: string): boolean {
  return normalizeText(phrase)
    .split(' ')
    .every((w) => variants(w).some((v) => nameTokens.has(v)));
}
