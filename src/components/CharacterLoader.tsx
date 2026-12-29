import { Alert, Button } from '@mui/material'
import firebase from 'firebase/compat/app'
import 'firebase/compat/firestore'
import React, { ReactElement, useEffect, useState } from 'react'

import { Character } from '../models'
import { getTitle } from '../utils'
import Loading from './Loading'

type LoadState =
  | { status: 'loading' | 'not-found' | 'failed' }
  | { status: 'loaded', character: Character }

type CharacterLoaderProps = {
  id: string
  children: (character: Character) => ReactElement
}

// Reads one character and renders children only once it has loaded
const CharacterLoader = ({ id, children }: CharacterLoaderProps) => {
  const [state, setState] = useState<LoadState>({ status: 'loading' })
  // Bumped by the retry button to read again without reloading the page
  const [attempt, setAttempt] = useState(0)
  const db = firebase.firestore()

  useEffect(() => {
    // Ignore an answer that arrives after leaving the page or switching characters
    let active = true
    setState({ status: 'loading' })
    db.collection('characters').doc(id).get().then((doc) => {
      if (!active) return
      if (!doc.exists) {
        setState({ status: 'not-found' })
        return
      }
      const character = Object.assign(new Character(), doc.data())
      document.title = getTitle(character)
      setState({ status: 'loaded', character })
    }).catch((error) => {
      if (!active) return
      console.error('Error getting character:', error)
      setState({ status: 'failed' })
    })
    return () => { active = false }
  }, [db, id, attempt])

  switch (state.status) {
    case 'loading':
      return <Loading />
    case 'not-found':
      return (
        <Alert severity="warning" sx={{ m: 2 }}>
          キャラクターが見つかりません。URLが間違っているか、削除された可能性があります。
        </Alert>
      )
    case 'failed':
      return (
        <Alert
          severity="error"
          sx={{ m: 2 }}
          action={(
            <Button color="inherit" size="small" onClick={() => setAttempt((n) => n + 1)}>
              再読み込み
            </Button>
          )}
        >
          キャラクターの読み込みに失敗しました。
        </Alert>
      )
    case 'loaded':
      return children(state.character)
  }
}

export default CharacterLoader
