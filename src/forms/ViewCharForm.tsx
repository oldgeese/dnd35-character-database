import React from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { useParams } from 'react-router-dom'

import { CharacterLoader } from '../components'
import { Character } from '../models'
import CharacterSheet from '../sheets'

const LoadedForm = ({ character }: { character: Character }) => {
  const methods = useForm({
    defaultValues: character,
  })
  const { handleSubmit, getValues } = methods

  const onSubmit = async () => { return }

  return (
    <FormProvider {...methods} >
      <form onSubmit={handleSubmit(onSubmit)}>
        <CharacterSheet input={false} values={getValues()} />
      </form>
    </FormProvider>
  )
}

const ViewCharForm = () => {
  document.querySelector('meta[name="viewport"]')?.setAttribute('content', 'width=1024')
  const { id } = useParams<{id: string}>()

  return (
    <CharacterLoader id={id}>
      {(character) => <LoadedForm character={character} />}
    </CharacterLoader>
  )
}

export default ViewCharForm
