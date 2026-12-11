import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import HomePage from './pages/HomePage';
import SportsCategoryPage from './pages/SportsCategoryPage';
import SportDetailPage from './pages/SportDetailPage';
import LiveScoresPage from './pages/LiveScoresPage';
import UpcomingMatchesPage from './pages/UpcomingMatchesPage';
import TournamentsPage from './pages/TournamentsPage';
import TournamentDetailPage from './pages/TournamentDetailPage';
import AnnouncementsPage from './pages/AnnouncementsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Student Pages & Bookings
import StudentDashboard from './dashboards/student/StudentDashboard';
import StudentProfilePage from './dashboards/student/StudentProfilePage';
import StudentSportsPage from './dashboards/student/StudentSportsPage';
import StudentSportRegistrationPage from './dashboards/student/StudentSportRegistrationPage';
import StudentNotificationsPage from './dashboards/student/StudentNotificationsPage';
import StudentResultsPage from './dashboards/student/StudentResultsPage';
import IndoorBookingPage from './bookings/IndoorBookingPage';
import MyBookingsPage from './bookings/MyBookingsPage';

// Faculty Pages
import FacultyDashboard from './dashboards/faculty/FacultyDashboard';
import FacultyActivitiesPage from './dashboards/faculty/FacultyActivitiesPage';
import FacultyParticipationPage from './dashboards/faculty/FacultyParticipationPage';
import FacultyAnnouncementsPage from './dashboards/faculty/FacultyAnnouncementsPage';

// Coordinator Pages
import CoordinatorDashboard from './dashboards/coordinator/CoordinatorDashboard';
import ManageSportsPage from './dashboards/coordinator/ManageSportsPage';
import ManageTeamsPage from './dashboards/coordinator/ManageTeamsPage';
import ManageTournamentsPage from './dashboards/coordinator/ManageTournamentsPage';
import ManageMatchesPage from './dashboards/coordinator/ManageMatchesPage';
import LiveScoreControllerPage from './dashboards/coordinator/LiveScoreControllerPage';
import ManageRegistrationsPage from './dashboards/coordinator/ManageRegistrationsPage';
import ManageFacilitiesPage from './dashboards/coordinator/ManageFacilitiesPage';
import ManageBookingsPage from './dashboards/coordinator/ManageBookingsPage';
import ManageAnnouncementsPage from './dashboards/coordinator/ManageAnnouncementsPage';
import CoordinatorReportsPage from './dashboards/coordinator/CoordinatorReportsPage';

// Admin Pages
import AdminDashboard from './dashboards/admin/AdminDashboard';
import AdminUsersPage from './dashboards/admin/AdminUsersPage';
import AdminPostersPage from './dashboards/admin/AdminPostersPage';
import AdminSettingsPage from './dashboards/admin/AdminSettingsPage';
import AdminAuditLogsPage from './dashboards/admin/AdminAuditLogsPage';

// Director Pages
import DirectorDashboard from './dashboards/director/DirectorDashboard';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/outdoor-sports" element={<SportsCategoryPage category="outdoor" />} />
              <Route path="/indoor-sports" element={<SportsCategoryPage category="indoor" />} />
              <Route path="/sports/:slug" element={<SportDetailPage />} />
              <Route path="/live-scores" element={<LiveScoresPage />} />
              <Route path="/upcoming-matches" element={<UpcomingMatchesPage />} />
              <Route path="/tournaments" element={<TournamentsPage />} />
              <Route path="/tournaments/:id" element={<TournamentDetailPage />} />
              <Route path="/announcements" element={<AnnouncementsPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* Student Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['student']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/student/dashboard" element={<StudentDashboard />} />
                <Route path="/student/profile" element={<StudentProfilePage />} />
                <Route path="/student/my-sports" element={<StudentSportsPage />} />
                <Route path="/student/register-sport" element={<StudentSportRegistrationPage />} />
                <Route path="/student/book-facility" element={<IndoorBookingPage />} />
                <Route path="/student/my-bookings" element={<MyBookingsPage />} />
                <Route path="/student/notifications" element={<StudentNotificationsPage />} />
                <Route path="/student/results" element={<StudentResultsPage />} />
              </Route>
            </Route>

            {/* Faculty Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['faculty']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/faculty/dashboard" element={<FacultyDashboard />} />
                <Route path="/faculty/activities" element={<FacultyActivitiesPage />} />
                <Route path="/faculty/participation" element={<FacultyParticipationPage />} />
                <Route path="/faculty/announcements" element={<FacultyAnnouncementsPage />} />
              </Route>
            </Route>

            {/* Coordinator Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['coordinator']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/coordinator/dashboard" element={<CoordinatorDashboard />} />
                <Route path="/coordinator/sports" element={<ManageSportsPage />} />
                <Route path="/coordinator/teams" element={<ManageTeamsPage />} />
                <Route path="/coordinator/tournaments" element={<ManageTournamentsPage />} />
                <Route path="/coordinator/matches" element={<ManageMatchesPage />} />
                <Route path="/coordinator/live-scores" element={<LiveScoreControllerPage />} />
                <Route path="/coordinator/registrations" element={<ManageRegistrationsPage />} />
                <Route path="/coordinator/facilities" element={<ManageFacilitiesPage />} />
                <Route path="/coordinator/bookings" element={<ManageBookingsPage />} />
                <Route path="/coordinator/announcements" element={<ManageAnnouncementsPage />} />
                <Route path="/coordinator/reports" element={<CoordinatorReportsPage />} />
              </Route>
            </Route>

            {/* Admin Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/users" element={<AdminUsersPage />} />
                <Route path="/admin/roles" element={<AdminUsersPage />} />
                <Route path="/admin/sports" element={<ManageSportsPage />} />
                <Route path="/admin/tournaments" element={<ManageTournamentsPage />} />
                <Route path="/admin/facilities" element={<ManageFacilitiesPage />} />
                <Route path="/admin/posters" element={<AdminPostersPage />} />
                <Route path="/admin/settings" element={<AdminSettingsPage />} />
                <Route path="/admin/reports" element={<CoordinatorReportsPage />} />
                <Route path="/admin/audit-logs" element={<AdminAuditLogsPage />} />
              </Route>
            </Route>

            {/* Sports Director Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['director']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/director/dashboard" element={<DirectorDashboard section="overview" />} />
                <Route path="/director/analytics" element={<DirectorDashboard section="analytics" />} />
                <Route path="/director/departments" element={<DirectorDashboard section="departments" />} />
                <Route path="/director/tournaments" element={<DirectorDashboard section="tournaments" />} />
                <Route path="/director/facilities" element={<DirectorDashboard section="facilities" />} />
                <Route path="/director/achievements" element={<DirectorDashboard section="achievements" />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
