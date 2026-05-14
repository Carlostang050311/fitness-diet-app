import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { initDB } from '@/db'
import LoginPage from '@/pages/Login'
import CalendarPage from '@/pages/Calendar'
import GoalsPage from '@/pages/Goals'
import ExercisesPage from '@/pages/Exercises'
import ProfilePage from '@/pages/Profile'
import StatsPage from '@/pages/Stats'
import ExportPage from '@/pages/Export'
import NutritionPage from '@/pages/Nutrition'
import BadgesPage from '@/pages/Badges'
import SwimPage from '@/pages/Swim'
import Layout from '@/components/Layout'

function App() {
  const { currentUser } = useAuthStore()

  useEffect(() => {
    initDB().catch(console.error)
  }, [])

  return (
    <Router>
      <Routes>
        <Route
          path="/login"
          element={currentUser ? <Navigate to="/" replace /> : <LoginPage />}
        />
        <Route
          path="/"
          element={currentUser ? <Layout /> : <Navigate to="/login" replace />}
        >
          <Route index element={<CalendarPage />} />
          <Route path="goals" element={<GoalsPage />} />
          <Route path="exercises" element={<ExercisesPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="stats" element={<StatsPage />} />
          <Route path="export" element={<ExportPage />} />
          <Route path="nutrition" element={<NutritionPage />} />
          <Route path="badges" element={<BadgesPage />} />
          <Route path="swim" element={<SwimPage />} />
        </Route>
      </Routes>
    </Router>
  )
}

export default App
