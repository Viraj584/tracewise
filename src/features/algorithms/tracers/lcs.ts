import { recorder, type Tone, type Tracer } from '../trace'

export const trace: Tracer = () => {
  const s = 'ABCBDA', t = 'BDCAB'
  const n = s.length, m = t.length
  const dp: (number | null)[][] = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i === 0 || j === 0 ? 0 : null)))
  const { frames, rec } = recorder()
  const grid = (tones: Record<string, Tone> = {}, arrows: { from: [number, number]; to: [number, number] }[] = []) => ({
    label: 'dp', cells: dp, rowLabels: ['∅', ...s], colLabels: ['∅', ...t], tones, arrows,
  })
  const strs = (i?: number, j?: number) => [
    { label: 's', values: [...s], tones: i ? { [i - 1]: 'compare' as Tone } : {} },
    { label: 't', values: [...t], tones: j ? { [j - 1]: 'compare' as Tone } : {} },
  ]
  rec({ note: 'dp[i][j] is the LCS length of the first i letters of s and the first j of t. Row 0 and column 0 are empty prefixes, so they are 0.', line: 0, grid: grid(), arrays: strs() })
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      if (s[i - 1] === t[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1]! + 1
        rec({ note: `s[${i - 1}] = t[${j - 1}] = ${s[i - 1]}: extend the diagonal, ${dp[i - 1][j - 1]} + 1 = ${dp[i][j]}.`, line: 3, grid: grid({ [`${i},${j}`]: 'swap', [`${i - 1},${j - 1}`]: 'compare' }, [{ from: [i - 1, j - 1], to: [i, j] }]), arrays: strs(i, j), vars: { i, j } })
      } else {
        dp[i][j] = Math.max(dp[i - 1][j]!, dp[i][j - 1]!)
        rec({ note: `${s[i - 1]} ≠ ${t[j - 1]}: drop one letter and keep the better result, max(${dp[i - 1][j]}, ${dp[i][j - 1]}) = ${dp[i][j]}.`, line: 5, grid: grid({ [`${i},${j}`]: 'active', [`${i - 1},${j}`]: 'compare', [`${i},${j - 1}`]: 'compare' }, [{ from: [i - 1, j], to: [i, j] }, { from: [i, j - 1], to: [i, j] }]), arrays: strs(i, j), vars: { i, j } })
      }
    }
  }
  // walk back
  const path: Record<string, Tone> = {}
  let i = n, j = m, out = ''
  while (i > 0 && j > 0) {
    if (s[i - 1] === t[j - 1]) { path[`${i},${j}`] = 'found'; out = s[i - 1] + out; i--; j-- }
    else if (dp[i - 1][j]! >= dp[i][j - 1]!) { path[`${i},${j}`] = 'visited'; i-- }
    else { path[`${i},${j}`] = 'visited'; j-- }
  }
  rec({ note: `The answer is dp[${n}][${m}] = ${dp[n][m]}. Walking back from the corner and taking every diagonal step spells one LCS: "${out}".`, line: 7, grid: grid(path), arrays: strs(), vars: { length: dp[n][m]!, lcs: out } })
  return {
    input: `s = "${s}", t = "${t}"`,
    pseudo: ['dp[0][*] ← 0; dp[*][0] ← 0', 'for i ← 1..n, j ← 1..m:', '  if s[i−1] = t[j−1]:', '    dp[i][j] ← dp[i−1][j−1] + 1', '  else:', '    dp[i][j] ← max(dp[i−1][j], dp[i][j−1])', '', 'return dp[n][m]  (walk back for the string)'],
    frames,
  }
}
