import React, { useEffect, useState, useCallback } from 'react';
import { Routes, Route, Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { AdminNav } from './components/layout/AdminNav';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { ToastContainer } from './components/common/Toast';
import { api } from './services/api';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { ProjectsPage } from './pages/public/ProjectsPage';
import { ProjectDetailPage } from './pages/public/ProjectDetailPage';
import { AboutPage } from './pages/public/AboutPage';
import { SkillsPage } from './pages/public/SkillsPage';
import { ExperiencePage } from './pages/public/ExperiencePage';
import { ContactPage } from './pages/public/ContactPage';
import { NotFoundPage } from './pages/public/NotFoundPage';

// Admin Pages
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { ProfileEditorPage } from './pages/admin/ProfileEditorPage';
import { ProjectsManagerPage } from './pages/admin/ProjectsManagerPage';
import { ContentManagerPage } from './pages/admin/ContentManagerPage';
import { AdminPreviewPage } from './pages/admin/AdminPreviewPage';

// Public Layout Wrapper
function PublicLayout({ profile }) {
  const { pathname } = useLocation();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-text-primary">
      <Navbar profile={profile} />
      <main className="flex-1 pt-16 flex flex-col">
        <Outlet />
      </main>
      <Footer profile={profile} />
    </div>
  );
}

// Admin Layout Wrapper
function AdminLayout({ hasDraftChanges, onPublishSuccess }) {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-text-primary">
      <AdminNav hasDraftChanges={hasDraftChanges} onPublishSuccess={onPublishSuccess} />
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
    </div>
  );
}

export function App() {
  const [profile, setProfile] = useState(null);
  const [hasDraftChanges, setHasDraftChanges] = useState(false);

  const checkStatus = useCallback(async () => {
    try {
      const [profRes, overviewRes] = await Promise.all([
        api.getProfile().catch(() => null),
        api.getAdminOverview().catch(() => null),
      ]);
      if (profRes?.profile) setProfile(profRes.profile);
      if (overviewRes?.stats) {
        setHasDraftChanges(overviewRes.stats.hasUnpublishedChanges || false);
      }
    } catch {
      // Ignore background refresh errors
    }
  }, []);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  return (
    <>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout profile={profile} />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:slug" element={<ProjectDetailPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/skills" element={<SkillsPage />} />
          <Route path="/experience" element={<ExperiencePage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Admin Login */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* Protected Admin Routes */}
        <Route
          element={
            <ProtectedRoute>
              <AdminLayout
                hasDraftChanges={hasDraftChanges}
                onPublishSuccess={checkStatus}
              />
            </ProtectedRoute>
          }
        >
          <Route path="/admin" element={<AdminDashboardPage onPublishChange={checkStatus} />} />
          <Route path="/admin/profile" element={<ProfileEditorPage onPublishChange={checkStatus} />} />
          <Route path="/admin/projects" element={<ProjectsManagerPage onPublishChange={checkStatus} />} />
          <Route path="/admin/content" element={<ContentManagerPage onPublishChange={checkStatus} />} />
        </Route>

        {/* Admin Preview Mode (Full screen staging view) */}
        <Route
          path="/admin/preview"
          element={
            <ProtectedRoute>
              <AdminPreviewPage onPublishChange={checkStatus} />
            </ProtectedRoute>
          }
        />
      </Routes>

      {/* Global Toast Notifications */}
      <ToastContainer />
    </>
  );
}

export default App;
