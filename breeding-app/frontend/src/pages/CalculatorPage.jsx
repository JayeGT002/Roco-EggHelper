import { useEffect } from 'react'
import { useApp } from '../store'
import PairingForm from '../components/PairingForm'

export default function CalculatorPage() {
  const { refreshIndividuals } = useApp()

  useEffect(() => {
    refreshIndividuals()
  }, [])

  return (
    <div>
      <div className="page-header">
        <h2>配对计算</h2>
      </div>
      <PairingForm />
    </div>
  )
}
