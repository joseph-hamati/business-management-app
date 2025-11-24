import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../utils/AuthContext';

export const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="sidebar text-white py-4 px-6 flex justify-between items-center">
      <div className="flex items-center gap-8">
        <Link to="/" className="text-2xl font-bold">📊 Business Manager</Link>
        <div className="flex gap-4">
          {user?.role === 'admin' && (
            <>
              <Link to="/admin/dashboard" className="hover:text-gray-300">Dashboard</Link>
              <Link to="/admin/employees" className="hover:text-gray-300">Employees</Link>
              <Link to="/admin/approvals" className="hover:text-gray-300">Approvals</Link>
            </>
          )}
          {user?.role === 'employee' && (
            <>
              <Link to="/employee/dashboard" className="hover:text-gray-300">Dashboard</Link>
              <Link to="/employee/customers" className="hover:text-gray-300">Customers</Link>
              <Link to="/employee/tasks" className="hover:text-gray-300">Tasks</Link>
            </>
          )}
        </div>
      </div>
      <div className="flex items-center gap-4">
        {user && <span>{user.firstName} {user.lastName}</span>}
        <button onClick={handleLogout} className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded">
          Logout
        </button>
      </div>
    </nav>
  );
};
