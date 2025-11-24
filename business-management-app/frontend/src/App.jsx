import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import AdminDashboard from './pages/AdminDashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';
import PrivateRoute from './utils/PrivateRoute'; // Import PrivateRoute
import { useAuth } from './utils/AuthContext'; // Import useAuth

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading Application...</div>; // Or a spinner
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage key={user ? 'loggedIn' : 'loggedOut'} />} />
      <Route path="/signup" element={<SignupPage />} />

      {/* Redirect root based on authentication */}
      <Route path="/" element={user ? <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/employee/dashboard'} /> : <Navigate to="/login" />} />

      {/* Admin Routes */}
      <Route path="/admin" element={<PrivateRoute allowedRoles={['admin']} />}>
        <Route path="dashboard" element={<AdminDashboard />} />
        {/* Other admin routes */}
      </Route>

      {/* Employee Routes */}
      <Route path="/employee" element={<PrivateRoute allowedRoles={['employee']} />}>
        <Route path="dashboard" element={<EmployeeDashboard />} />
        {/* Other employee routes */}
      </Route>

      {/* Fallback for unauthorized/not found */}
      <Route path="/unauthorized" element={<div>You are not authorized to view this page.</div>} />
      <Route path="*" element={<div>Page Not Found</div>} />
    </Routes>
  );
}

export default App;

