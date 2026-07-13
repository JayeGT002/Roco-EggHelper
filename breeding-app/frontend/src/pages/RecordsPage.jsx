import { useEffect, useState, useCallback } from 'react'
import { useApp } from '../store'
import { createIndividual, updateIndividual, deleteIndividual } from '../api'
import IndividualForm from '../components/IndividualForm'
import DataToolbar from '../components/DataToolbar'

export default function RecordsPage() {
  const {
    species, individuals, individualsTotal,
    refreshSpecies, refreshIndividuals, showToast,
  } = useApp()

  const [filters, setFilters] = useState({
    species_id: '',
    is_big_chunk: '',
    role: '',
    status: '',
  })

  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)

  const loadData = useCallback(() => {
    const params = {}
    if (filters.species_id) params.species_id = filters.species_id
    if (filters.is_big_chunk !== '') params.is_big_chunk = filters.is_big_chunk
    if (filters.role) params.role = filters.role
    if (filters.status) params.status = filters.status
    refreshIndividuals(params)
  }, [filters, refreshIndividuals])

  useEffect(() => {
    refreshSpecies()
    loadData()
  }, [])

  useEffect(() => {
    loadData()
  }, [filters])

  const handleFilterChange = (e) => {
    const { name, value } = e.target
    setFilters(prev => ({
      ...prev,
      [name]: name === 'is_big_chunk' ? (value === '' ? '' : value === 'true') : value,
    }))
  }

  const handleCreate = async (data) => {
    try {
      await createIndividual(data)
      showToast('个体添加成功')
      setShowForm(false)
      loadData()
    } catch (e) {
      showToast('添加失败: ' + e.message, 'error')
    }
  }

  const handleUpdate = async (data) => {
    try {
      await updateIndividual(editing.id, data)
      showToast('个体更新成功')
      setEditing(null)
      loadData()
    } catch (e) {
      showToast('更新失败: ' + e.message, 'error')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('确定删除这个个体吗？')) return
    try {
      await deleteIndividual(id)
      showToast('个体已删除')
      loadData()
    } catch (e) {
      showToast('删除失败: ' + e.message, 'error')
    }
  }

  return (
    <div>
      <div className="page-header">
        <h2>育种记录</h2>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <DataToolbar onRefresh={loadData} />
          <button className="btn" onClick={() => { setShowForm(true); setEditing(null) }}>+ 添加个体</button>
        </div>
      </div>

      <div className="filter-bar">
        <select name="species_id" value={filters.species_id} onChange={handleFilterChange}>
          <option value="">全部种族</option>
          {species.map(s => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
        <select name="is_big_chunk" value={filters.is_big_chunk} onChange={handleFilterChange}>
          <option value="">全部体型</option>
          <option value="true">大块头</option>
          <option value="false">非大块头</option>
        </select>
        <select name="role" value={filters.role} onChange={handleFilterChange}>
          <option value="">全部身份</option>
          <option value="待分配">待分配</option>
          <option value="父本">父本</option>
          <option value="母本">母本</option>
          <option value="后备父本">后备父本</option>
          <option value="后备母本">后备母本</option>
        </select>
        <select name="status" value={filters.status} onChange={handleFilterChange}>
          <option value="">全部状态</option>
          <option value="培育中">培育中</option>
          <option value="已毕业">已毕业</option>
          <option value="已淘汰">已淘汰</option>
        </select>
        <span style={{ color: '#888', fontSize: '14px', marginLeft: 'auto' }}>
          共 {individualsTotal} 条记录
        </span>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowForm(false) }}>
          <div className="modal">
            <h3 style={{ margin: '0 0 16px 0' }}>添加个体</h3>
            <IndividualForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
          </div>
        </div>
      )}

      {editing && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setEditing(null) }}>
          <div className="modal">
            <h3 style={{ margin: '0 0 16px 0' }}>编辑个体 #{editing.id}</h3>
            <IndividualForm
              key={editing.id}
              initialData={editing}
              onSubmit={handleUpdate}
              onCancel={() => setEditing(null)}
            />
          </div>
        </div>
      )}

      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>种族</th>
            <th>性别</th>
            <th>体重</th>
            <th>体型%</th>
            <th>大块头</th>
            <th>身份</th>
            <th>状态</th>
            <th>代数</th>
            <th>奖牌</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          {individuals.length === 0 ? (
            <tr>
              <td colSpan={11} style={{ textAlign: 'center', padding: '40px', color: '#888' }}>
                暂无个体记录，点击「添加个体」开始
              </td>
            </tr>
          ) : (
            individuals.map(ind => {
              const isHighBody = ind.bodyValue >= 98
              const isBig = ind.isBigChunk

              let rowStyle = {}
              if (isBig) rowStyle = { backgroundColor: '#fff5f5' }
              else if (isHighBody) rowStyle = { backgroundColor: '#f0fff4' }

              return (
                <tr key={ind.id} style={rowStyle}>
                  <td>{ind.id}</td>
                  <td>{ind.speciesName}</td>
                  <td>{ind.gender}</td>
                  <td>{ind.weight}</td>
                  <td style={{ color: isHighBody ? '#38a169' : undefined, fontWeight: isHighBody ? 'bold' : undefined }}>
                    {ind.bodyValue}%
                  </td>
                  <td>{isBig ? '✅' : '-'}</td>
                  <td>{ind.role}</td>
                  <td>{ind.status}</td>
                  <td>{ind.generation}</td>
                  <td style={{ maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis' }} title={ind.medals}>
                    {ind.medals || '-'}
                  </td>
                  <td>
                    <button className="btn btn-sm" onClick={() => setEditing(ind)}>编辑</button>
                    {' '}
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(ind.id)}>删除</button>
                  </td>
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}
