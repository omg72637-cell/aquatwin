import { useContext } from 'react'
import { AquaTwinContext, type AquaTwinContextValue } from '../app/AppContext'

export function useAquaTwin(): AquaTwinContextValue {
  const ctx = useContext(AquaTwinContext)
  if (!ctx) {
    throw new Error('useAquaTwin must be used inside AquaTwinProvider')
  }
  return ctx
}
