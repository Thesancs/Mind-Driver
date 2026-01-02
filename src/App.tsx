import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppShell } from './app/AppShell';
import { AuthProvider } from './lib/auth';
import { ProtectedRoute } from './app/ProtectedRoute';

import Login from './app/routes/login';
import Signup from './app/routes/signup';
import ResetPassword from './app/routes/reset-password';
import Onboarding from './app/routes/onboarding';
import Dashboard from './app/routes/dashboard';
import Entry from './app/routes/entry';
import Expenses from './app/routes/expenses';

import Settings from './app/routes/settings';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Private Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/onboarding" element={<Onboarding />} />

            <Route element={<AppShell />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/entry" element={<Entry />} />
              <Route path="/expenses" element={<Expenses />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
