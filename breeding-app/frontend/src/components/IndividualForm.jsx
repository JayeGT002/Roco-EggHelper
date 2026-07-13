import { useState, useEffect } from 'react'
import { useApp } from '../store'

export default function IndividualForm({ initialData, onSubmit, onCancel }) {
  const { species } = useApp()
  const isEdit = !!initialData

  const [form, setForm] = useState({
    speciesId: initialData?.speciesId || '',
    gender: initialData?.gender || '♂',
    height: initialData?.height ?? '',
    weight: initialData?.weight ?? '',
    voice: initialData?.voice || '',
    isBigChunk: initialData?.isBigChunk || false,
    medals: initialData?.medals || '',
    groupNum: initialData?.groupNum || 1,
    role: initialData?.role || '待分配',
    status: initialData?.status || '培育中',
    generation: initialData?.generation || 1,
    notes: initialData?.notes || '',
  })

  const [selectedSpecies, setSelectedSpecies] = useState(null)

  useEffect(() => {
    if (form.speciesId && species.length > 0) {
      const s = species.find(sp => sp.id === Number(form.speciesId))
      setSelectedSpecies(s || null)
    } else {
      setSelectedSpecies(null)
    }
  }, [form.speciesId, species])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : value,
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const data = {
      speciesId: Number(form.speciesId),
      gender: form.gender,
      height: form.height ? parseFloat(form.height) : null,
      weight: parseFloat(form.weight),
      voice: form.voice || null,
      isBigChunk: form.isBigChunk,
      medals: form.medals,
      groupNum: Number(form.groupNum) || 1,
      role: form.role,
      status: form.status,
      generation: Number(form.generation) || 1,
      notes: form.notes,
    }
    onSubmit(data)
  }

  return (
    <form onSubmit={handleSubmit} className="form-grid">
      <div className="form-group">
        <label>种族</label>
        <select name="speciesId" value={form.speciesId} onChange={handleChange} required>
          <option value="">请选择种族</option>
          {species.map(s => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>
      <div className="form-group">
        <label>性别</label>
        <select name="gender" value={form.gender} onChange={handleChange} required>
          <option value="♂">♂</option>
          <option value="♀">♀</option>
          <option value="未知">未知</option>
        </select>
      </div>
      <div className="form-group">
        <label>体重</label>
        <input name="weight" type="number" step="0.01" value={form.weight} onChange={handleChange} required />
        {selectedSpecies && (
          <small style={{ color: '#888' }}>
            范围: {selectedSpecies.minWeight} ~ {selectedSpecies.maxWeight}
          </small>
        )}
      </div>
      <div className="form-group">
        <label>身高</label>
        <input name="height" type="number" step="0.01" value={form.height} onChange={handleChange} />
      </div>
      <div className="form-group">
        <label>声音</label>
        <input name="voice" value={form.voice} onChange={handleChange} />
      </div>
      <div className="form-group">
        <label>身份</label>
        <select name="role" value={form.role} onChange={handleChange}>
          <option value="待分配">待分配</option>
          <option value="父本">父本</option>
          <option value="母本">母本</option>
          <option value="后备父本">后备父本</option>
          <option value="后备母本">后备母本</option>
        </select>
      </div>
      <div className="form-group">
        <label>状态</label>
        <select name="status" value={form.status} onChange={handleChange}>
          <option value="培育中">培育中</option>
          <option value="已毕业">已毕业</option>
          <option value="已淘汰">已淘汰</option>
        </select>
      </div>
      <div className="form-group">
        <label>育种组别</label>
        <input name="groupNum" type="number" min="1" value={form.groupNum} onChange={handleChange} />
      </div>
      <div className="form-group">
        <label>代数</label>
        <input name="generation" type="number" min="1" value={form.generation} onChange={handleChange} />
      </div>
      <div className="form-group">
        <label>奖牌</label>
        <input name="medals" value={form.medals} onChange={handleChange} placeholder="多个用逗号分隔" />
      </div>
      <div className="form-group">
        <label>
          <input type="checkbox" name="isBigChunk" checked={form.isBigChunk} onChange={handleChange} />
          {' '}大块头
        </label>
      </div>
      <div className="form-group" style={{ gridColumn: '1 / -1' }}>
        <label>备注</label>
        <textarea name="notes" value={form.notes} onChange={handleChange} rows={2} />
      </div>
      <div style={{ display: 'flex', gap: '8px' }}>
        <button type="submit" className="btn">{isEdit ? '保存修改' : '添加个体'}</button>
        {onCancel && <button type="button" className="btn btn-outline" onClick={onCancel}>取消</button>}
      </div>
    </form>
  )
}
