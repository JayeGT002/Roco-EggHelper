import { useState } from 'react'
import { createSpecies } from '../api'
import { useApp } from '../store'

export default function SpeciesForm({ onSuccess }) {
  const { showToast } = useApp()
  const [form, setForm] = useState({
    name: '',
    maxHeight: '',
    minHeight: '',
    maxWeight: '',
    minWeight: '',
  })

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await createSpecies({
        name: form.name,
        maxHeight: parseFloat(form.maxHeight),
        minHeight: parseFloat(form.minHeight),
        maxWeight: parseFloat(form.maxWeight),
        minWeight: parseFloat(form.minWeight),
      })
      showToast('种族添加成功（重启容器后将丢失临时添加）')
      setForm({ name: '', maxHeight: '', minHeight: '', maxWeight: '', minWeight: '' })
      if (onSuccess) onSuccess()
    } catch (err) {
      showToast('添加失败: ' + err.message, 'error')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form-grid">
      <div className="form-group">
        <label>名称</label>
        <input name="name" value={form.name} onChange={handleChange} required />
      </div>
      <div className="form-group">
        <label>最小身高</label>
        <input name="minHeight" type="number" step="0.01" value={form.minHeight} onChange={handleChange} required />
      </div>
      <div className="form-group">
        <label>最大身高</label>
        <input name="maxHeight" type="number" step="0.01" value={form.maxHeight} onChange={handleChange} required />
      </div>
      <div className="form-group">
        <label>最小体重</label>
        <input name="minWeight" type="number" step="0.01" value={form.minWeight} onChange={handleChange} required />
      </div>
      <div className="form-group">
        <label>最大体重</label>
        <input name="maxWeight" type="number" step="0.01" value={form.maxWeight} onChange={handleChange} required />
      </div>
      <button type="submit" className="btn">添加种族</button>
    </form>
  )
}
