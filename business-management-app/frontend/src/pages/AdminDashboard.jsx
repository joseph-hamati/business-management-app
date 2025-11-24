import React, { useEffect, useState } from 'react';
import { useAuth } from '../utils/AuthContext';
import api from '../utils/api';
import CustomerList from '../components/CustomerList';
import EmployeeList from '../components/EmployeeList'; // Import EmployeeList

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [pendingEmployees, setPendingEmployees] = useState([]);
  const [allEmployees, setAllEmployees] = useState([]);
  const [loadingCustomers, setLoadingCustomers] = useState(true);
  const [loadingEmployees, setLoadingEmployees] = useState(true);
  const [error, setError] = useState(null);
  const [employeeError, setEmployeeError] = useState(null);

  useEffect(() => {
    fetchCustomers();
    fetchAllEmployees();
    fetchPendingEmployees();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoadingCustomers(true);
      const res = await api.get('/customers');
      setCustomers(res.data);
    } catch (err) {
      console.error('Error fetching customers:', err);
      setError('Failed to fetch customers.');
    } finally {
      setLoadingCustomers(false);
    }
  };

  const fetchAllEmployees = async () => {
    try {
      setLoadingEmployees(true);
      const res = await api.get('/admin/employees');
      setAllEmployees(res.data);
    } catch (err) {
      console.error('Error fetching all employees:', err);
      setEmployeeError('Failed to fetch all employees.');
    } finally {
      setLoadingEmployees(false);
    }
  };

  const fetchPendingEmployees = async () => {
    try {
      const res = await api.get('/admin/employees/pending');
      setPendingEmployees(res.data);
    } catch (err) {
      console.error('Error fetching pending employees:', err);
      setEmployeeError('Failed to fetch pending employees.');
    }
  };

  const handleUpdateCustomerStatus = async (customerId, status) => {
    try {
      await api.put(`/customers/${customerId}/status`, { status });
      fetchCustomers(); // Re-fetch customers to update the list
    } catch (err) {
      console.error('Error updating customer status:', err);
      setError('Failed to update customer status.');
    }
  };

  const handleApproveEmployee = async (employeeId) => {
    try {
      await api.put(`/admin/employees/${employeeId}/approve`);
      fetchPendingEmployees(); // Refresh pending list
      fetchAllEmployees();    // Refresh all employees list
    } catch (err) {
      console.error('Error approving employee:', err);
      setEmployeeError('Failed to approve employee.');
    }
  };

  const handleRejectEmployee = async (employeeId) => {
    try {
      await api.delete(`/admin/employees/${employeeId}/reject`);
      fetchPendingEmployees(); // Refresh pending list
      fetchAllEmployees();    // Refresh all employees list
    } catch (err) {
      console.error('Error rejecting employee:', err);
      setEmployeeError('Failed to reject employee.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-4">Admin Dashboard</h1>
      <p className="text-gray-700">Welcome, Admin {user?.username || user?.id}!</p>
      <button
        onClick={logout}
        className="mt-4 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
      >
        Logout
      </button>

      {/* Quick Stats */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Total Employees</h2>
          <p className="text-3xl text-indigo-600">{allEmployees.length}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Total Customers</h2>
          <p className="text-3xl text-green-600">{customers.length}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Total Revenue</h2>
          {/* This will require summing up approved customer sales later */}
          <p className="text-3xl text-yellow-600">--</p>
        </div>
      </div>

      {/* Pending Employee Approvals */}
      <div className="mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Pending Employee Approvals</h2>
        {employeeError && <p className="text-red-500 mb-4">{employeeError}</p>}
        {loadingEmployees ? (
          <p>Loading pending employees...</p>
        ) : (
          <EmployeeList
            employees={pendingEmployees}
            onApprove={handleApproveEmployee}
            onReject={handleRejectEmployee}
            showActions={true}
          />
        )}
      </div>

      {/* All Customers */}
      <div className="mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">All Customers</h2>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        {loadingCustomers ? (
          <p>Loading customers...</p>
        ) : (
          <CustomerList
            customers={customers}
            onUpdateStatus={handleUpdateCustomerStatus}
            showActions={true}
          />
        )}
      </div>

      {/* All Employees */}
      <div className="mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">All Employees</h2>
        {employeeError && <p className="text-red-500 mb-4">{employeeError}</p>}
        {loadingEmployees ? (
          <p>Loading all employees...</p>
        ) : (
          <EmployeeList employees={allEmployees} showActions={false} />
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
