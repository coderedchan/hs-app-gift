function normalize(value) {
  return value.normalize('NFKD').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9, ]/g, ' ').replace(/\b(a|an|the|it was|it is)\b/g, ' ').replace(/\s+/g, ' ').trim()
}
export function localGuide(chapter, action, answer, level) {
  if (action === 'hint') return { accepted: false, message: chapter.hints[Math.min(level, chapter.hints.length - 1)] }
  const accepted = chapter.answers.some(candidate => normalize(candidate) === normalize(answer))
  return { accepted, message: accepted ? chapter.note : 'Try another answer, or ask Wren for a clue.' }
}
