import { createContext, useContext, useEffect, useState } from 'react'
import { SAMPLE } from './data.js'

const DB_KEY = 'pld.db.v2'
const USER_KEY = 'pld.user.v2'

const Ctx = createContext(null)

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function StoreProvider({ children }) {
  const [db, setDb] = useState(() => readJSON(DB_KEY, SAMPLE))
  const [user, setUser] = useState(() => readJSON(USER_KEY, null))

  useEffect(() => {
    try { localStorage.setItem(DB_KEY, JSON.stringify(db)) } catch { /* storage full or blocked */ }
  }, [db])

  useEffect(() => {
    try {
      if (user) localStorage.setItem(USER_KEY, JSON.stringify(user))
      else localStorage.removeItem(USER_KEY)
    } catch { /* ignore */ }
  }, [user])

  // Apply a change to a copy of the data
  const update = (fn) => setDb((prev) => fn(structuredClone(prev)))
  const resetDemo = () => setDb(structuredClone(SAMPLE))

  return (
    <Ctx.Provider value={{ db, update, resetDemo, user, setUser }}>
      {children}
    </Ctx.Provider>
  )
}

export const useStore = () => useContext(Ctx)

export const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
