import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute, { getRoleHomePath } from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import PendingApproval from './pages/auth/PendingApproval';
import SuperAdminDashboard from './pages/superadmin/SuperAdminDashboard';
import FacultyDashboard from './pages/faculty/FacultyDashboard';
import WorkManager from './pages/faculty/WorkManager';
import EventManager from './pages/faculty/EventManager';
import IssueManager from './pages/faculty/IssueManager';
import AlertsPanel from './pages/faculty/AlertsPanel';
import HomeScreen from './pages/student/HomeScreen';
import LiveCampus from './pages/student/LiveCampus';
import CampusPassport from './pages/student/CampusPassport';
import CollegeWork from './pages/student/CollegeWork';
import QuizPlayer from './pages/student/QuizPlayer';
import OpportunityEngine from './pages/student/OpportunityEngine';
import Events from './pages/student/Events';
import CampusIssues from './pages/student/CampusIssues';

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return <Navigate to={getRoleHomePath(user)} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#18181b',
              color: '#f4f4f5',
              border: '1px solid #27272a',
            },
          }}
        />
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/pending" element={<PendingApproval />} />

          {/* Super Admin */}
          <Route
            path="/superadmin"
            element={
              <ProtectedRoute allowedRoles={['superadmin']}>
                <Layout>
                  <SuperAdminDashboard />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Faculty */}
          <Route
            path="/faculty"
            element={
              <ProtectedRoute allowedRoles={['faculty']}>
                <Layout>
                  <FacultyDashboard />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/faculty/work"
            element={
              <ProtectedRoute allowedRoles={['faculty']}>
                <Layout>
                  <WorkManager />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/faculty/events"
            element={
              <ProtectedRoute allowedRoles={['faculty']}>
                <Layout>
                  <EventManager />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/faculty/issues"
            element={
              <ProtectedRoute allowedRoles={['faculty']}>
                <Layout>
                  <IssueManager />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/faculty/alerts"
            element={
              <ProtectedRoute allowedRoles={['faculty']}>
                <Layout>
                  <AlertsPanel />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Student */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <Layout>
                  <HomeScreen />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/live"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <Layout>
                  <LiveCampus />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/passport"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <Layout>
                  <CampusPassport />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/work"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <Layout>
                  <CollegeWork />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/work/quiz/:id"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <Layout>
                  <QuizPlayer />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/opportunities"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <Layout>
                  <OpportunityEngine />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/events"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <Layout>
                  <Events />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/issues"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <Layout>
                  <CampusIssues />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
