import React from 'react'
import { useFormContext, useWatch } from 'react-hook-form'

import {
  calcModifier,
  calcSkillModifier,
  calcSkillModifierWithoutAbility,
  getAbilityPosition,
} from '../utils'
import ComputeValue from './ComputeValue'

type SkillComputeValueProps = {
  align?: string
  input: boolean
  index: number
  field: 'skillModifier' | 'abilityModifier'
}

// Custom skills have an editable ability, so follow its current value to pick the score to compute from
const SkillComputeValue = ({ index, field, ...props }: SkillComputeValueProps) => {
  const { control } = useFormContext()
  const skill = `skills.${index}`
  const ability = useWatch({ control, name: `${skill}.ability` })
  const position = getAbilityPosition(ability)
  const name = `${skill}.${field}`
  const others = `${skill}.ranks,${skill}.penalty,${skill}.miscModifier`

  // The keys remount ComputeValue when the ability becomes known or unknown, so it always recomputes
  if (position === undefined) {
    return (
      <ComputeValue
        key="unknown"
        name={name}
        subscribe={others}
        compute={(xs: string[]) => {
          const total = calcSkillModifierWithoutAbility(xs)
          return field === 'abilityModifier' && total !== '' ? 0 : total
        }}
        {...props}
      />
    )
  }

  const score = `abilities.${position}.score`
  return field === 'abilityModifier'
    ? <ComputeValue key="known" name={name} subscribe={score} compute={calcModifier} {...props} />
    : <ComputeValue key="known" name={name} subscribe={`${score},${others}`} compute={calcSkillModifier} {...props} />
}

export default SkillComputeValue
