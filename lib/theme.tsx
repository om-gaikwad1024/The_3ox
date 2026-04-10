'use client'
import { createContext, useContext, useState, useEffect, useCallback } from 'react'

export const ACCENT_COLORS = [
  { name: 'lavender', value: '#C4B5FD', rgb: '196,181,253', scribble: 'cz i love it!' },
  { name: 'rose',     value: '#FDA4AF', rgb: '253,164,175', scribble: null },
  { name: 'sky',      value: '#7DD3FC', rgb: '125,211,252', scribble: null },
  { name: 'sage',     value: '#86EFAC', rgb: '134,239,172', scribble: null },
  { name: 'amber',    value: '#FCD34D', rgb: '252,211,77',  scribble: null },
] as const

export type AccentColor = typeof ACCENT_COLORS[number]

interface ThemeCtx {
  accent: AccentColor
  setAccent: (a: AccentColor) => void
}

const Ctx = createContext<ThemeCtx>({ accent: ACCENT_COLORS[0], setAccent: () => {} })

function applyAccent(a: AccentColor) {
  document.documentElement.style.setProperty('--accent', a.value)
  document.documentElement.style.setProperty('--accent-rgb', a.rgb)
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [accent, setAccentState] = useState<AccentColor>(ACCENT_COLORS[0])

  useEffect(() => {
    const saved = localStorage.getItem('bm-accent')
    const found = ACCENT_COLORS.find(c => c.name === saved)
    if (found) { setAccentState(found); applyAccent(found) }
  }, [])

  const setAccent = useCallback((a: AccentColor) => {
    setAccentState(a)
    localStorage.setItem('bm-accent', a.name)
    applyAccent(a)
  }, [])

  return <Ctx.Provider value={{ accent, setAccent }}>{children}</Ctx.Provider>
}

export const useTheme = () => useContext(Ctx)