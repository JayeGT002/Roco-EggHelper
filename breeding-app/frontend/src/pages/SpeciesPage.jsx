import { useEffect } from 'react'
import { useApp } from '../store'

export default function SpeciesPage() {
  const { species, refreshSpecies } = useApp()

  useEffect(() => {
    refreshSpecies()
  }, [])

  return (
    <div>
      <div className="page-header">
        <h2>种族数据库</h2>
        <div className="notice">
          种族数据由管理员维护，编辑 data/species.json 后重启容器生效
        </div>
      </div>
      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>名称</th>
            <th>最小身高</th>
            <th>最大身高</th>
            <th>最小体重</th>
            <th>最大体重</th>
          </tr>
        </thead>
        <tbody>
          {species.length === 0 ? (
            <tr>
              <td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: '#888' }}>
                暂无种族数据
              </td>
            </tr>
          ) : (
            species.map(s => (
              <tr key={s.id}>
                <td>{s.id}</td>
                <td><strong>{s.name}</strong></td>
                <td>{s.minHeight}</td>
                <td>{s.maxHeight}</td>
                <td>{s.minWeight}</td>
                <td>{s.maxWeight}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
