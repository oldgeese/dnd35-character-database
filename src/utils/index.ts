import type { Character } from '../models'
const ABILITY_POSITION: { [s:string]: number } = {
  '【筋】': 0,
  '【敏】': 1,
  '【耐】': 2,
  '【知】': 3,
  '【判】': 4,
  '【魅】': 5,
}

const ST_CORRESPONTING_ABILITY: { [s:string]: string }= {
  '頑健【耐久力】': '【耐】',
  '反応【敏捷力】': '【敏】',
  '意志【判断力】': '【判】',
}

export const getSTCorrespondingAbility = (name: string) => ST_CORRESPONTING_ABILITY[name]
export const getAbilityPosition = (ability: string) => ABILITY_POSITION[ability]

export const calcModifier = (xs: string[]) => Math.floor((Number(xs[0]) - 10) / 2)
export const calcArmorClass = (xs: string[]) => xs.reduce((acc, cur) => Number(acc) + Number(cur), 10)
export const calcInitiative = ([dex, misc]: [string, string]) => calcModifier([dex]) + Number(misc)
export const calcSavingThrow = ([base, dex, magic, misc, temp]: [string, string, string, string, string]) => Number(base)
  + calcModifier([dex]) + Number(magic) + Number(misc) + Number(temp)
export const calcGrappleModifier = ([bab, str, size, misc]: [string, string, string, string]) => Number(bab) + calcModifier([str])
  + Number(size) + Number(misc)
export const calcSkillModifier = ([ability, rank, penalty, misc]: [string, string, string, string]) => calcModifier([ability])
  + Number(rank) + Number(penalty) + Number(misc)
// For a custom skill whose ability is blank or not recognised. A row with no numbers stays blank.
export const calcSkillModifierWithoutAbility = (xs: string[]) => xs.every((x) => x === '')
  ? ''
  : xs.reduce((acc, cur) => acc + Number(cur), 0)

export const getHomeTitle = () => 'D&D 3.5版 キャラクターデータベース' + (process.env.FIREBASE_ENV === 'dev' ? '(開発用)' : '')
export const getTitle = (char: Character) => ( char.pcName === '' ? '名前なし' : char.pcName ) + ' - ' + getHomeTitle()

// Only strings and numbers are searchable; other stored values would turn into text like "[object Object]"
const toSearchableText = (s: unknown) => {
  if (typeof s === 'string') return s
  if (typeof s === 'number') return String(s)
  return ''
}

// Fold full/half-width (NFKC) and letter case, and drop separators, so they all match.
// Hiragana and katakana are kept distinct on purpose (#508).
const normalizeForSearch = (s: unknown) => toSearchableText(s)
  .normalize('NFKC')
  .toLowerCase()
  // Separators people may or may not type: whitespace, middle dots (NFKC maps ･ to ・), bullets, = and /
  .replace(/[\s・·‧•=/]/g, '')

export const matchesCharacterSearch = (char: Character, query: string) => {
  const q = normalizeForSearch(query)
  if (q === '') return true
  return [char.pcName, char.plName, char.classLevel].some((field) => normalizeForSearch(field).includes(q))
}

// react-hook-form does not copy class instances: its default and current values would be the same
// object, so edits would never make the form dirty. Copy them into plain objects and arrays.
// structuredClone would do, but Safari before 15.4 lacks it.
export const toFormValues = <T>(values: T): T => {
  const copy = (value: unknown): unknown => {
    if (value === null || typeof value !== 'object') return value
    if (value instanceof Date) return new Date(value)
    if (Array.isArray(value)) return value.map(copy)
    const source = value as Record<string, unknown>
    const result: Record<string, unknown> = {}
    Object.keys(source).forEach((key) => { result[key] = copy(source[key]) })
    return result
  }
  return copy(values) as T
}
