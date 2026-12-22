import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthProvider'
import { AdminPage } from './pages/AdminPage'
import { FavoritesPage } from './pages/FavoritesPage'
import { LoginPage } from './pages/LoginPage'
import { MyTrailsPage } from './pages/MyTrailsPage'
import { ProfilePage } from './pages/ProfilePage'
import { RegisterPage } from './pages/RegisterPage'
import { TrailDetailPage } from './pages/TrailDetailPage'
import { TrailFormPage } from './pages/TrailFormPage'
import { TrailsPage } from './pages/TrailsPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<TrailsPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="trails/:id" element={<TrailDetailPage />} />
            <Route
              path="trails/new"
              element={
                <ProtectedRoute roles={['author']}>
                  <TrailFormPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="trails/:id/edit"
              element={
                <ProtectedRoute roles={['author']}>
                  <TrailFormPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="my-trails"
              element={
                <ProtectedRoute roles={['author']}>
                  <MyTrailsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="favorites"
              element={
                <ProtectedRoute>
                  <FavoritesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="admin"
              element={
                <ProtectedRoute roles={['admin']}>
                  <AdminPage />
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
