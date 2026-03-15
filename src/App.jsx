import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoadingScreen from './components/UI/LoadingScreen';

// Lazy load all routes for code splitting
const LayoutV3 = lazy(() => import('./components/Layout/LayoutV3'));
const ProtectedRoute = lazy(() => import('./components/Auth/ProtectedRoute'));
const AdminRoute = lazy(() => import('./components/Auth/AdminRoute'));
const Landing = lazy(() => import('./pages/Landing'));
const Login = lazy(() => import('./pages/Login'));
const Onboarding = lazy(() => import('./pages/Onboarding'));
const HomeV3 = lazy(() => import('./pages/HomeV3'));
const Curhat = lazy(() => import('./pages/Curhat'));
const Mood = lazy(() => import('./pages/Mood'));
const Arah = lazy(() => import('./pages/Arah'));
const Skill = lazy(() => import('./pages/Skill'));
const Career = lazy(() => import('./pages/Career'));
const Tenang = lazy(() => import('./pages/Tenang'));
const Refleksi = lazy(() => import('./pages/Refleksi'));
const Settings = lazy(() => import('./pages/Settings'));
const Analytics = lazy(() => import('./pages/Analytics'));
const Admin = lazy(() => import('./pages/Admin'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const Finance = lazy(() => import('./pages/Finance'));





function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/onboarding" element={<Onboarding />} />

          {/* V3 App Routes - Protected */}
          <Route path="/app" element={
            <ProtectedRoute>
              <LayoutV3 />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="/app/home" replace />} />
            <Route path="home" element={<HomeV3 />} />
            <Route path="curhat" element={<Curhat />} />
            <Route path="mood" element={<Mood />} />
            <Route path="arah" element={<Arah />} />
            <Route path="skill" element={<Skill />} />
            <Route path="career" element={<Career />} />
            <Route path="tenang" element={<Tenang />} />
            <Route path="refleksi" element={<Refleksi />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="settings" element={<Settings />} />
            <Route path="finance" element={<Finance />} />
          </Route>

          {/* Admin Login - Public */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Admin Route - Protected */}
          <Route path="/admin" element={
            <AdminRoute>
              <Admin />
            </AdminRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
