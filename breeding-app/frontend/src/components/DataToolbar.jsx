import { useApp } from '../store'
import { exportData, importData } from '../api'

export default function DataToolbar({ onRefresh }) {
  const { showToast } = useApp()

  const handleExport = async () => {
    try {
      const blob = await exportData()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `breeding-backup-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
      showToast('导出成功')
    } catch (e) {
      showToast('导出失败: ' + e.message, 'error')
    }
  }

  const handleImport = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    try {
      const result = await importData(file)
      showToast(`导入成功，共 ${result.imported} 条记录`)
      if (onRefresh) onRefresh()
    } catch (err) {
      showToast('导入失败: ' + err.message, 'error')
    }
    e.target.value = ''
  }

  return (
    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
      <button onClick={handleExport} className="btn btn-outline">
        📥 导出 JSON
      </button>
      <label className="btn btn-outline" style={{ cursor: 'pointer' }}>
        📤 导入 JSON
        <input
          type="file"
          accept=".json"
          onChange={handleImport}
          style={{ display: 'none' }}
        />
      </label>
    </div>
  )
}
