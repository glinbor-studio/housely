export type ExpenseKind = 'shopping' | 'utilities' | 'internet' | 'other'

// A word of the title that starts with one of these tells the kind. Short words that start other words
// ("gas" and "gastos") must match whole, so they are listed apart.
const KINDS: Array<{ kind: Exclude<ExpenseKind, 'other'>; starts: string[]; whole: string[] }> = [
  { kind: 'shopping', starts: ['compra', 'super', 'mercadona', 'grocer'], whole: [] },
  { kind: 'utilities', starts: ['electric', 'agua', 'water'], whole: ['luz', 'gas', 'power'] },
  { kind: 'internet', starts: ['internet', 'wifi', 'fibra'], whole: [] },
]

// The kind of an expense, guessed from its title (in English or Spanish), so the list can show a symbol
// for it. Accents and case do not matter; anything else is "other".
export const expenseKind = (title: string): ExpenseKind => {
  const words = title
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
  return (
    KINDS.find(
      ({ starts, whole }) =>
        words.some((word) => starts.some((start) => word.startsWith(start))) ||
        words.some((word) => whole.includes(word)),
    )?.kind ?? 'other'
  )
}
