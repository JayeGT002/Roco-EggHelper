import { createContext, useContext, useState, useCallback } from 'react'
import { getSpecies as fetchSpecies, getIndividuals as fetchIndividuals } from './api'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [species, setSpecies] = useState([])
  const [individuals, setIndividuals] = useState([])
  const [individualsTotal, setIndividualsTotal] = useState(0)
  const [toast, setToast] = useState(null)

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }, [])

  const refreshSpecies = useCallback(async () => {
    try {
      const data = await fetchSpecies()
      setSpecies(data)
    } catch (e) {
      showToast('获取种族数据失败: ' + e.message, 'error')
    }
  }, [showToast])

  const refreshIndividuals = useCallback(async (params = {}) => {
    try {
      const data = await fetchIndividuals(params)
      setIndividuals(data.items || [])
      setIndividualsTotal(data.total || 0)
    } catch (e) {
      showToast('获取个体数据失败: ' + e.message, 'error')
    }
  }, [showToast])

  return (
    <AppContext.Provider value={{
      species,
      setSpecies,
      individuals,
      individualsTotal,
      toast,
      showToast,
      refreshSpecies,
      refreshIndividuals,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
