import { useState, useEffect } from 'react'
import BirthdaySetup from './components/BirthdaySetup'
import Dashboard from './components/Dashboard'
import './index.css'

export default function App() {
  const [birthday, setBirthday] = useState(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem('before30_birthday')
    if (stored) setBirthday(stored)
    setLoaded(true)
  }, [])

  if (!loaded) return null

  if (!birthday) {
    return (
      <BirthdaySetup
        onSave={(date) => {
          localStorage.setItem('before30_birthday', date)
          setBirthday(date)
        }}
      />
    )
  }

  return (
    <Dashboard
      birthday={birthday}
      onReset={() => {
        if (confirm('Reset your birthday? This will clear all data.')) {
          localStorage.clear()
          setBirthday(null)
        }
      }}
    />
  )
}
