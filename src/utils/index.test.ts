import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createFormControl } from 'react-hook-form'
import type { Character } from '../models'
import { calcSkillModifierWithoutAbility, matchesCharacterSearch, toFormValues } from './index.ts'

// Only the searched fields matter; the cast keeps fixtures short.
const char = (fields: Record<string, unknown>) => fields as unknown as Character

const matches = (fields: Record<string, unknown>, query: string) => matchesCharacterSearch(char(fields), query)

test('empty or separator-only query matches everything', () => {
  assert.equal(matches({ pcName: 'エルフ' }, ''), true)
  assert.equal(matches({ pcName: 'エルフ' }, ' 　・/='), true)
  assert.equal(matches({}, ''), true)
})

test('searches pcName, plName and classLevel', () => {
  const c = { pcName: 'アリス', plName: 'たろう', classLevel: 'ファイター5', race: 'エルフ' }
  assert.equal(matches(c, 'アリス'), true)
  assert.equal(matches(c, 'たろう'), true)
  assert.equal(matches(c, 'ファイター'), true)
  assert.equal(matches(c, 'エルフ'), false)
})

test('matches substrings', () => {
  assert.equal(matches({ pcName: 'グレゴリー' }, 'ゴリ'), true)
  assert.equal(matches({ pcName: 'グレゴリー' }, 'ゴリラ'), false)
})

test('folds full-width and half-width characters (NFKC)', () => {
  assert.equal(matches({ pcName: 'カタカナ' }, 'ｶﾀｶﾅ'), true)
  assert.equal(matches({ pcName: 'ｶﾀｶﾅ' }, 'カタカナ'), true)
  assert.equal(matches({ pcName: 'ガンダルフ' }, 'ｶﾞﾝﾀﾞﾙﾌ'), true)
  assert.equal(matches({ classLevel: 'Fighter５' }, 'fighter5'), true)
})

test('ignores letter case', () => {
  assert.equal(matches({ pcName: 'ABC' }, 'ａｂｃ'), true)
  assert.equal(matches({ pcName: 'abc' }, 'ABC'), true)
})

test('keeps hiragana and katakana distinct (#508)', () => {
  assert.equal(matches({ pcName: 'カタカナ' }, 'かたかな'), false)
  assert.equal(matches({ pcName: 'ひらがな' }, 'ヒラガナ'), false)
})

test('ignores whitespace, ・, = and / in both query and field', () => {
  assert.equal(matches({ pcName: 'ジョン・スミス' }, 'ジョンスミス'), true)
  assert.equal(matches({ pcName: 'ジョンスミス' }, 'ジョン・スミス'), true)
  assert.equal(matches({ pcName: 'ジョン･スミス' }, 'ジョン・スミス'), true)
  assert.equal(matches({ pcName: 'アン=マリー' }, 'アン マリー'), true)
  assert.equal(matches({ pcName: 'アン＝マリー' }, 'アンマリー'), true)
  assert.equal(matches({ classLevel: 'ファイター／ウィザード' }, 'ファイターウィザード'), true)
  assert.equal(matches({ classLevel: 'ファイター/ウィザード' }, 'ファイターウィザード'), true)
  assert.equal(matches({ pcName: 'ジョン　スミス' }, 'ジョン スミス'), true)
})

test('ignores other middle dots and bullets in names and queries', () => {
  for (const dot of ['·', '‧', '•']) {
    const name = `ジョン${dot}スミス`
    assert.equal(matches({ pcName: name }, 'ジョンスミス'), true)
    assert.equal(matches({ pcName: name }, 'ジョン・スミス'), true)
    assert.equal(matches({ plName: 'ジョンスミス' }, name), true)
    assert.equal(matches({}, dot), true)
  }
})

// The fields are typed string, but stored data may hold numbers, so keep them searchable.
test('numeric fields are searchable', () => {
  assert.equal(matches({ classLevel: 5 }, '5'), true)
})

test('non-string, non-number fields never match', () => {
  assert.equal(matches({ pcName: { name: 'x' } }, 'object'), false)
  assert.equal(matches({ pcName: null, plName: undefined, classLevel: ['ファイター'] }, 'ファイター'), false)
  assert.equal(matches({ pcName: null }, 'null'), false)
  assert.equal(matches({}, 'undefined'), false)
})

test('toFormValues keeps the form defaults separate from the edited values', () => {
  class Item { name = '' }
  class Sheet {
    pcName = ''
    item = new Item()
    items = [new Item()]
  }
  const { control, setValue } = createFormControl({ defaultValues: toFormValues(new Sheet()) })
  setValue('pcName', 'a')
  setValue('item.name', 'b')
  setValue('items.0.name', 'c')
  assert.equal(control._defaultValues.pcName, '')
  assert.equal(control._defaultValues.item?.name, '')
  assert.equal(control._defaultValues.items?.[0]?.name, '')
})

test('toFormValues copies dates and works without structuredClone', (t) => {
  const original = globalThis.structuredClone
  t.after(() => { globalThis.structuredClone = original })
  Reflect.deleteProperty(globalThis, 'structuredClone')

  const updateTime = new Date('2026-01-02T03:04:05Z')
  const copy = toFormValues({ updateTime, tags: ['a'], image: null, rank: 1, classSkill: false })
  assert.deepEqual(copy, { updateTime, tags: ['a'], image: null, rank: 1, classSkill: false })
  assert.notEqual(copy.updateTime, updateTime)
})

test('a skill without a known ability totals its other values, and an empty row stays blank', () => {
  assert.equal(calcSkillModifierWithoutAbility(['6', '-1', '2']), 7)
  assert.equal(calcSkillModifierWithoutAbility(['6', '', '']), 6)
  assert.equal(calcSkillModifierWithoutAbility(['0', '', '']), 0)
  assert.equal(calcSkillModifierWithoutAbility(['', '', '']), '')
})
