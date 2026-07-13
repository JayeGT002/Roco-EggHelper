import { useState } from 'react'
import { useApp } from '../store'
import { calculatePairing } from '../api'

export default function PairingForm() {
  const { individuals, refreshIndividuals, showToast } = useApp()
  const [fatherId, setFatherId] = useState('')
  const [motherId, setMotherId] = useState('')
  const [result, setResult] = useState(null)

  const fathers = individuals.filter(
    i => i.gender === '♂' && i.role !== '母本'
  )
  const mothers = individuals.filter(
    i => i.gender === '♀' && i.role !== '父本'
  )

  const father = individuals.find(i => i.id === Number(fatherId))
  const mother = individuals.find(i => i.id === Number(motherId))

  const handleCalculate = async () => {
    if (!fatherId || !motherId) {
      showToast('请选择父本和母本', 'error')
      return
    }
    try {
      const res = await calculatePairing(Number(fatherId), Number(motherId))
      setResult(res)
    } catch (e) {
      showToast('计算失败: ' + e.message, 'error')
    }
  }

  return (
    <div>
      <div className="pairing-container">
        <div className="pairing-card">
          <h3 style={{ margin: '0 0 12px 0', color: '#2b6cb0' }}>父本</h3>
          <div className="form-group">
            <label>选择父本</label>
            <select value={fatherId} onChange={e => { setFatherId(e.target.value); setResult(null) }}>
              <option value="">请选择...</option>
              {fathers.map(ind => (
                <option key={ind.id} value={ind.id}>
                  #{ind.id} {ind.speciesName} (体型%: {ind.bodyValue}%)
                </option>
              ))}
            </select>
          </div>
          {father && (
            <div className="pairing-info">
              <p><strong>种族:</strong> {father.speciesName}</p>
              <p><strong>体重:</strong> {father.weight}</p>
              <p><strong>体型%:</strong> <span style={{ color: father.bodyValue >= 98 ? '#38a169' : '#e53e3e' }}>{father.bodyValue}%</span></p>
            </div>
          )}
        </div>

        <div className="pairing-plus">×</div>

        <div className="pairing-card">
          <h3 style={{ margin: '0 0 12px 0', color: '#c53030' }}>母本</h3>
          <div className="form-group">
            <label>选择母本</label>
            <select value={motherId} onChange={e => { setMotherId(e.target.value); setResult(null) }}>
              <option value="">请选择...</option>
              {mothers.map(ind => (
                <option key={ind.id} value={ind.id}>
                  #{ind.id} {ind.speciesName} (体型%: {ind.bodyValue}%)
                </option>
              ))}
            </select>
          </div>
          {mother && (
            <div className="pairing-info">
              <p><strong>种族:</strong> {mother.speciesName}</p>
              <p><strong>体重:</strong> {mother.weight}</p>
              <p><strong>体型%:</strong> <span style={{ color: mother.bodyValue >= 98 ? '#38a169' : '#e53e3e' }}>{mother.bodyValue}%</span></p>
            </div>
          )}
        </div>
      </div>

      <div style={{ textAlign: 'center', margin: '20px 0' }}>
        <button className="btn btn-primary" onClick={handleCalculate} disabled={!fatherId || !motherId}>
          计算预期子代
        </button>
      </div>

      {result && (
        <div className="result-card">
          <h3 style={{ margin: '0 0 16px 0', textAlign: 'center' }}>预期子代结果</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="stat-item">
              <span className="stat-label">预期体重</span>
              <span className="stat-value">{result.childWeight}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">预期体型%</span>
              <span className="stat-value" style={{
                color: result.childBodyValue >= 98 ? '#38a169' : '#e53e3e'
              }}>{result.childBodyValue}%</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">父本体型%</span>
              <span className="stat-value">{result.fatherBodyValue}%</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">母本体型%</span>
              <span className="stat-value">{result.motherBodyValue}%</span>
            </div>
          </div>
          <p style={{ textAlign: 'center', color: '#888', marginTop: '12px', fontSize: '13px' }}>
            子代预期体重 = (父本体重 + 母本体重) / 2
            <br />
            子代预期体型% = (父本体型% + 母本体型%) / 2
          </p>
        </div>
      )}
    </div>
  )
}
