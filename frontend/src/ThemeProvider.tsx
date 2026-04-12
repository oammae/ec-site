import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { applyMode, Mode } from '@cloudscape-design/global-styles'

type ThemeContextType = {
  darkMode: boolean
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType>({ darkMode: true, toggleTheme: () => {} })

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode')
    return saved !== null ? saved === 'true' : true
  })

  useEffect(() => {
    applyMode(darkMode ? Mode.Dark : Mode.Light)
    localStorage.setItem('darkMode', String(darkMode))
  }, [darkMode])

  return (
    <ThemeContext.Provider value={{ darkMode, toggleTheme: () => setDarkMode(prev => !prev) }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)
