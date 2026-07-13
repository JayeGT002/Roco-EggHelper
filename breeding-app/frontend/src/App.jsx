import { Routes, Route, NavLink, Navigate } from 'react-router-dom'
import { useApp } from './store'
import SpeciesPage from './pages/SpeciesPage'
import RecordsPage from './pages/RecordsPage'
import CalculatorPage from './pages/CalculatorPage'

export default function App() {
  const { toast } = useApp()

  return (
    <div className="app">
      <nav className="navbar">
        <div className="navbar-brand">🐣 洛克王国育种管理器</div>
        <div className="navbar-links">
          <NavLink to="/records" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            育种记录
          </NavLink>
          <NavLink to="/species" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            种族数据库
          </NavLink>
          <NavLink to="/calculate" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            配对计算
          </NavLink>
        </div>
      </nav>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Navigate to="/records" replace />} />
          <Route path="/records" element={<RecordsPage />} />
          <Route path="/species" element={<SpeciesPage />} />
          <Route path="/calculate" element={<CalculatorPage />} />
        </Routes>
      </main>

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.message}
        </div>
      )}
    </div>
  )
}
