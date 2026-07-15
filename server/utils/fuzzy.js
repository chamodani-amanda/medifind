// Levenshtein edit distance, used to tolerate typos in medicine name search.
export function levenshtein(a, b) {
  const s = a.toLowerCase()
  const t = b.toLowerCase()
  const rows = s.length + 1
  const cols = t.length + 1
  const dist = Array.from({ length: rows }, (_, i) => [i, ...Array(cols - 1).fill(0)])
  for (let j = 1; j < cols; j++) dist[0][j] = j

  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1
      dist[i][j] = Math.min(
        dist[i - 1][j] + 1,
        dist[i][j - 1] + 1,
        dist[i - 1][j - 1] + cost,
      )
    }
  }
  return dist[rows - 1][cols - 1]
}

// Lower score is a better match. Exact/substring matches always outrank fuzzy ones.
export function matchScore(query, candidate) {
  const q = query.toLowerCase().trim()
  const c = candidate.toLowerCase()
  if (!q) return Infinity
  if (c === q) return 0
  if (c.includes(q)) return 1
  return 2 + levenshtein(q, c) / Math.max(q.length, c.length)
}
