import { Routes, Route, Navigate } from 'react-router-dom'
import { auth } from './api'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import FilesHome from './pages/FilesHome.jsx'
import Dashboard from './pages/Dashboard.jsx'

function Protected({ children }) {
  if (!auth.isAuthenticated()) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/"
        element={
          <Protected>
            <FilesHome />
          </Protected>
        }
      />
      <Route
        path="/files/:fileId"
        element={
          <Protected>
            <Dashboard />
          </Protected>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
