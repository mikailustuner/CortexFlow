export function extractTopics(text: string): string[] {
  const words = (text.toLowerCase().match(/[a-zğüşöçı0-9]+/g) || []);
  const freq: Record<string, number> = {};
  for (const w of words) freq[w] = (freq[w] || 0) + 1;
  return Object.entries(freq)
    .filter(([w, n]) => w.length > 5 && n > 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([w]) => w);
}
