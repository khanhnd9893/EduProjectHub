const SUGGESTION_LIMIT = 4
const FILLER_WORDS = new Set(['toi', 'minh', 'muon', 'cach', 'lam', 'sao', 'the', 'nao', 'cho', 'hoi', 'nhu', 'khong'])

function suggestionWords(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
    .replace(/đ/g, 'd').split(/[^a-z0-9]+/).filter(Boolean)
}

export function findSuggestedFaqs(faqs, input) {
  const words = suggestionWords(input).filter((word) => word.length >= 2 && !FILLER_WORDS.has(word))
  if (!words.length) return []

  return faqs.map((faq) => {
    const questionWords = suggestionWords(faq.question)
    const score = words.filter((word) => questionWords.some((candidate) => candidate.startsWith(word))).length
    return { faq, score }
  }).filter(({ score }) => score >= Math.ceil(words.length / 2))
    .sort((a, b) => b.score - a.score)
    .slice(0, SUGGESTION_LIMIT)
    .map(({ faq }) => faq)
}
