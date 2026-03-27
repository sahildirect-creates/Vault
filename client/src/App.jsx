import { Routes, Route } from 'react-router-dom'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import BeneficiaryAccess from './pages/BeneficiaryAccess'

function App() {
  return (
    <div className="min-h-screen bg-vault-bg">
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/beneficiary" element={<BeneficiaryAccess />} />
      </Routes>
    </div>
  )
}

export default App
