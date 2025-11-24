import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './utils/AuthContext';
import { PrivateRoute } from './utils/PrivateRoute';

import { Navbar } from './components/Navbar';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { EmployeeDashboard } from './pages/EmployeeDashboard';
import { AddCustomerPage } from './pages/AddCustomerPage';
import { ApprovalsPage } from './pages/ApprovalsPage';

import './index.css';

function AppContent() {
  return (
    <Router>
      <AuthContext.Consumer>
        {({ user }) => (
          <>
            {user && <Navbar />}
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />

              <Route
                path="/admin/dashboard"
                element={
                  <PrivateRoute requiredRole="admin">
                    <AdminDashboard />
                  </PrivateRoute>
                }
              />

              <Route
                path="/admin/approvals"
                element={
                  <PrivateRoute requiredRole="admin">
                    <ApprovalsPage />
                  </PrivateRoute>
                }
              />

              <Route
                path="/employee/dashboard"
                element={
                  <PrivateRoute>
                    <EmployeeDashboard />
                  </PrivateRoute>
                }
              />

              <Route
                path="/employee/customers"
                element={
                  <PrivateRoute>
                    <AddCustomerPage />
                  </PrivateRoute>
                }
              />

              <Route path="/" element={<Navigate to="/login" />} />
            </Routes>
          </>
        )}
      </AuthContext.Consumer>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
