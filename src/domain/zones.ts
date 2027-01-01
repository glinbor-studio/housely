export type ZoneKind = 'bathroom' | 'kitchen' | 'living' | 'outdoor' | 'hall' | 'laundry' | 'other'

const KEYWORDS: Array<{ kind: Exclude<ZoneKind, 'other'>; words: string[] }> = [
  { kind: 'bathroom', words: ['bath', 'bano', 'aseo', 'wc', 'toilet', 'ducha', 'shower'] },
  { kind: 'kitchen', words: ['kitchen', 'cocina'] },
  { kind: 'living', words: ['living', 'salon', 'sala', 'lounge', 'comedor', 'sofa'] },
  { kind: 'outdoor', words: ['terraz', 'terrace', 'balcon', 'patio'] },
  { kind: 'hall', words: ['pasillo', 'entrada', 'recibidor', 'hall', 'entrance'] },
  { kind: 'laundry', words: ['lavadero', 'lavadora', 'tendedero', 'laundry'] },
]

// The zones that most flats have are told apart by their name (in English or Spanish), so
// they can have their own symbol. Any other name is "other". Accents and case do not matter.
export const zoneKind = (name: string): ZoneKind => {
  const plain = name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  return KEYWORDS.find(({ words }) => words.some((word) => plain.includes(word)))?.kind ?? 'other'
}
