export function fuzzyScore(query: string, text: string): number {
  if (!query) return 1;
  const q = query.toLowerCase().trim();
  const t = text.toLowerCase();
  if (t === q) return 1000;
  if (t.startsWith(q)) return 600 - t.length;
  const idx = t.indexOf(q);
  if (idx !== -1) return 400 - idx;
  let qi = 0;
  let score = 100;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      if (ti === 0 || t[ti - 1] === " " || t[ti - 1] === "-") score += 25;
      qi++;
    }
  }
  return qi === q.length ? score - t.length : 0;
}
