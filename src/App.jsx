import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './contexts/AppContext';

import PublicLayout from './layouts/PublicLayout';
import StudentLayout from './layouts/StudentLayout';
import AdminLayout from './layouts/AdminLayout';

import HomePage from './pages/public/HomePage';
import {
  AboutPage,
  FeaturesPage,
  HowItWorksPage,
  PublicNewsPage,
  PublicGuidesPage,
  PublicResourcesPage,
  FaqsPage,
  ContactPage,
} from './pages/public/PublicInfoPages';
import { LoginPage, RegisterPage, ForgotPasswordPage } from './pages/public/AuthPages';

import StudentDashboard from './pages/student/StudentDashboard';
import StudentOnboarding from './pages/student/StudentOnboarding';
const PastQuestionsPage = lazy(() => import('./pages/student/PastQuestionsPage'));
const FlashcardsPage = lazy(() => import('./pages/student/FlashcardsPage'));
const PdfReaderPage = lazy(() => import('./pages/student/PdfReaderPage'));
const SubjectsPage = lazy(() => import('./pages/student/SubjectsPage'));
const PracticeEnginePage = lazy(() => import('./pages/student/PracticeEnginePage'));
const CbtSimulatorPage = lazy(() => import('./pages/student/CbtSimulatorPage'));
const admissionPage = (name) => lazy(() => import('./pages/student/AdmissionPages').then((module) => ({ default: module[name] })));
const InstitutionDirectoryPage = admissionPage('InstitutionDirectoryPage');
const CourseFinderPage = admissionPage('CourseFinderPage');
const AdmissionCheckerPage = admissionPage('AdmissionCheckerPage');
const ResultsCentrePage = admissionPage('ResultsCentrePage');
const extraPage = (name) => lazy(() => import('./pages/student/StudentExtrasPages').then((module) => ({ default: module[name] })));
const StudyPlannerPage = extraPage('StudyPlannerPage');
const BookmarksPage = extraPage('BookmarksPage');
const ProfilePage = extraPage('ProfilePage');

const adminPage = (name) => lazy(() => import('./pages/admin/AdminPages').then((module) => ({ default: module[name] })));
const AdminOverviewPage = adminPage('AdminOverviewPage');
const AdminUsersPage = adminPage('AdminUsersPage');
const AdminQuestionsPage = adminPage('AdminQuestionsPage');
const ContentManager = lazy(() => import('./pages/admin/ContentManager'));
const AdminSyllabusPage = () => <ContentManager initial="subjects" />;
const AdminInstitutionsPage = () => <ContentManager initial="institutions" />;
const AdminNewsPage = lazy(() => import('./pages/admin/NewsManager'));
const AdminResourcesPage = () => <ContentManager initial="learning_resources" />;
const AdminReportsPage = adminPage('AdminReportsPage');
const AdminAuditPage = adminPage('AdminAuditPage');
const AdminSettingsPage = adminPage('AdminSettingsPage');
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AnalyticsDashboard from './pages/admin/AnalyticsDashboard';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Suspense fallback={<div role="status" className="p-6 text-sm">Loading workspace…</div>}>
        <Routes>
          {/* Public Website */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/jamb-prep" element={<PublicGuidesPage />} />
            <Route path="/admissions" element={<AdmissionCheckerPage />} />
            <Route path="/resources" element={<PublicResourcesPage />} />
            <Route path="/news" element={<PublicNewsPage />} />
            <Route path="/faqs" element={<FaqsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          </Route>

          {/* Student Platform */}
          <Route path="/dashboard" element={<StudentLayout />}>
            <Route index element={<StudentDashboard />} />
            <Route path="setup" element={<StudentOnboarding />} />
            <Route path="past-questions" element={<PastQuestionsPage />} />
            <Route path="flashcards" element={<FlashcardsPage />} />
            <Route path="reader" element={<PdfReaderPage />} />
            <Route path="subjects" element={<SubjectsPage />} />
            <Route path="practice" element={<PracticeEnginePage />} />
            <Route path="cbt" element={<CbtSimulatorPage />} />
            <Route path="results" element={<ResultsCentrePage />} />
            <Route path="institutions" element={<InstitutionDirectoryPage />} />
            <Route path="courses" element={<CourseFinderPage />} />
            <Route path="checker" element={<AdmissionCheckerPage />} />
            <Route path="guides" element={<PublicGuidesPage />} />
            <Route path="news" element={<PublicNewsPage />} />
            <Route path="resources" element={<PublicResourcesPage />} />
            <Route path="planner" element={<StudyPlannerPage />} />
            <Route path="bookmarks" element={<BookmarksPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          {/* Admin Dashboard (Option A: Supabase Auth + user_roles gate) */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="questions" element={<AdminQuestionsPage />} />
            <Route path="syllabus" element={<AdminSyllabusPage />} />
            <Route path="institutions" element={<AdminInstitutionsPage />} />
            <Route path="news" element={<AdminNewsPage />} />
            <Route path="resources" element={<AdminResourcesPage />} />
            <Route path="analytics" element={<AnalyticsDashboard />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="audit" element={<AdminAuditPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </BrowserRouter>
    </AppProvider>
  );
}
