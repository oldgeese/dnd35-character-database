import { Alert, Button, CircularProgress, TextField } from '@mui/material'
import React, { useState } from 'react'
import { Controller, FormProvider, SubmitHandler, useForm } from 'react-hook-form'
import { useParams } from 'react-router-dom'
import { SaveError, updateCharacter } from '../api/characters'
import {
    CharacterLoader,
    Label,
    PromptIfDirty
} from '../components'
import { Character } from '../models'
import CharacterSheet from '../sheets'
import { toFormValues } from '../utils'

type LoadedFormProps = {
  id: string
  character: Character
}

const LoadedForm = ({ id, character }: LoadedFormProps) => {
  const [saveFailed, setSaveFailed] = useState(false)

  const methods = useForm({
    defaultValues: toFormValues(character),
  })
  const { control, formState:{isSubmitting, errors}, handleSubmit, getValues, setError } = methods

  const onSubmit: SubmitHandler<Character> = async (values) => {
    setSaveFailed(false)
    try {
      await updateCharacter(id, values, values.passwordForUpdate)
      document.location.href = '/'
    } catch (error) {
      console.error('Error saving character: ', error)
      const kind = error instanceof SaveError ? error.kind : 'other'
      if (kind === 'wrong-password') {
        setError('passwordForUpdate', { type: 'manual', message: 'パスワードが誤っています。' })
      } else if (kind === 'not-editable') {
        setError('passwordForUpdate', { type: 'manual', message: 'このキャラクターは編集できません。' })
      } else {
        setSaveFailed(true)
      }
    }
  }

  return (
    <FormProvider {...methods}>
      <form>
        <PromptIfDirty />
        <CharacterSheet input values={getValues()} />
        <Label>パスワード</Label>
        <Controller
          control={control}
          name="passwordForUpdate"
          render={({field}) => (
            <TextField error={errors.passwordForUpdate? true : false} helperText={errors.passwordForUpdate?.message && errors.passwordForUpdate?.message} type="password" size="small" margin="none" variant="outlined" {...field}/>
          )}
          />
        <br />
        <br />
        {saveFailed && <Alert severity="error" sx={{ mb: 2 }}>保存に失敗しました。時間をおいてもう一度お試しください。</Alert>}
        {isSubmitting
          ? <CircularProgress />
          : <Button onClick={handleSubmit(onSubmit)} variant="contained" color="primary" disabled={isSubmitting}>保存</Button>}
      </form>
    </FormProvider>
  )
}

const EditCharForm = () => {
  document.querySelector('meta[name="viewport"]')?.setAttribute('content', 'width=1024')
  const { id } = useParams<{id: string}>()

  return (
    <CharacterLoader id={id}>
      {(character) => <LoadedForm id={id} character={character} />}
    </CharacterLoader>
  )
}

export default EditCharForm
