import { Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import ProjectsList from './pages/ProjectsList'
import ProjectDetails from './pages/ProjectDetails'
import KanbanBoard from './pages/KanbanBoard'
import KeyTaskMatrix from './pages/KeyTaskMatrix'
import Sprints from './pages/Sprints'
import Metrics from './pages/Metrics'

const queryClient = new QueryClient()

function AppRoutes() {
  const { isAuthenticated } = useAuth()

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/projects" element={<ProtectedRoute><ProjectsList /></ProtectedRoute>} />
        <Route path="/projects/:id" element={<ProtectedRoute><ProjectDetails /></ProtectedRoute>} />
        <Route path="/kanban/:projectId" element={<ProtectedRoute><KanbanBoard /></ProtectedRoute>} />
        <Route path="/ktm/:projectId" element={<ProtectedRoute><KeyTaskMatrix /></ProtectedRoute>} />
        <Route path="/sprints/:projectId" element={<ProtectedRoute><Sprints /></ProtectedRoute>} />
        <Route path="/metrics/:projectId" element={<ProtectedRoute><Metrics /></ProtectedRoute>} />
      </Routes>
    </Layout>
  )
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </QueryClientProvider>
  )
}

export default App