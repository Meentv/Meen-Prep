import React from 'react';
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
import SubjectsPage from './pages/student/SubjectsPage';
import PracticeEnginePage from './pages/student/PracticeEnginePage';
import CbtSimulatorPage from './pages/student/CbtSimulatorPage';
import {
  InstitutionDirectoryPage,
  CourseFinderPage,
  AdmissionCheckerPage,
  ResultsCentrePage,
} from './pages/student/AdmissionPages';
import { StudyPlannerPage, BookmarksPage, ProfilePage } from './pages/student/StudentExtrasPages';

import {
  AdminOverviewPage,
  AdminUsersPage,
  AdminQuestionsPage,
  AdminSyllabusPage,
  AdminInstitutionsPage,
  AdminNewsPage,
  AdminResourcesPage,
  AdminAnalyticsPage,
  AdminReportsPage,
  AdminAuditPage,
  AdminSettingsPage,
} from './pages/admin/AdminPages';
import AdminLoginPage from './pages/admin/AdminLoginPage';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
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
            <Route path="analytics" element={<AdminAnalyticsPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="audit" element={<AdminAuditPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
