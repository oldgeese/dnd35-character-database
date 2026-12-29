import React from 'react'
import { useFormContext, useWatch } from 'react-hook-form'

import { calcModifier, calcSkillModifier, getAbilityPosition } from '../utils'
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
  const score = `abilities.${getAbilityPosition(ability)}.score`

  return field === 'abilityModifier'
    ? <ComputeValue name={`${skill}.abilityModifier`} subscribe={score} compute={calcModifier} {...props} />
    : (
      <ComputeValue
        name={`${skill}.skillModifier`}
        subscribe={`${score},${skill}.ranks,${skill}.penalty,${skill}.miscModifier`}
        compute={calcSkillModifier}
        {...props}
      />
    )
}

export default SkillComputeValue
