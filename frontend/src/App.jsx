import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import AdminDashboard from './pages/admin/Dashboard';
import StudentDashboard from './pages/student/Dashboard';
import CoordinatorDashboard from './pages/coordinator/Dashboard';
import StudentList from './pages/admin/StudentList';
import ScholarshipPredictions from './pages/admin/ScholarshipPredictions';
import DropoutPredictions from './pages/admin/DropoutPredictions';
import Analytics from './pages/admin/Analytics';
import StudentProfile from './pages/student/Profile';
import Notifications from './pages/student/Notifications';
import AtRiskStudents from './pages/coordinator/AtRiskStudents';
import Unauthorized from './pages/Unauthorized';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/students"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <StudentList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/scholarship"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ScholarshipPredictions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dropout"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DropoutPredictions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Analytics />
              </ProtectedRoute>
            }
          />

          {/* Student Routes */}
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/profile"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/notifications"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <Notifications />
              </ProtectedRoute>
            }
          />

          {/* Coordinator Routes */}
          <Route
            path="/coordinator/dashboard"
            element={
              <ProtectedRoute allowedRoles={['coordinator']}>
                <CoordinatorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/coordinator/at-risk"
            element={
              <ProtectedRoute allowedRoles={['coordinator']}>
                <AtRiskStudents />
              </ProtectedRoute>
            }
          />

          {/* Default Routes */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;