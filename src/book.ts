import book from '../content/adventure.json'
export { book }
export type Chapter = typeof book.chapters[number]
export const key = 'memoryquest:' + book.id
export type Progress = { count: number; route: number | null; opened: boolean; paths: number[] }
export function load(): Progress {
  const empty = { count: 0, route: null, opened: false, paths: book.chapters.map(() => 0) }
  try {
    const p = JSON.parse(localStorage.getItem(key) || 'null')
    if (!p || ![0, 1].includes(p.route) || !Number.isInteger(p.count) || p.count < 0 || p.count > book.chapters.length) return empty
    const paths = book.chapters.map((_, i) => i >= p.count ? 0 : [1, 2, 3].includes(p.paths?.[i]) ? p.paths[i] : 1 << p.route)
    return { count: p.count, route: p.route, opened: p.opened === true && p.count === book.chapters.length, paths }
  } catch { return empty }
}
