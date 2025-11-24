import React, { useState, useEffect } from 'react';
import { adminAPI } from '../utils/api';
import { Pie, Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement);

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await adminAPI.getDashboardStats();
        setStats(response.data);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to fetch stats');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) return <div className="p-8">Loading...</div>;
  if (error) return <div className="p-8 text-red-600">{error}</div>;

  const serviceData = {
    labels: stats?.serviceBreakdown.map(s => s.name) || [],
    datasets: [{
      data: stats?.serviceBreakdown.map(s => s.count) || [],
      backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56'],
    }],
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="card">
          <h3 className="text-gray-600 text-sm">Total Employees</h3>
          <p className="text-3xl font-bold text-blue-600">{stats?.totalEmployees || 0}</p>
        </div>
        <div className="card">
          <h3 className="text-gray-600 text-sm">Total Customers</h3>
          <p className="text-3xl font-bold text-green-600">{stats?.totalCustomers || 0}</p>
        </div>
        <div className="card">
          <h3 className="text-gray-600 text-sm">Total Revenue</h3>
          <p className="text-3xl font-bold text-purple-600">${parseFloat(stats?.totalRevenue || 0).toFixed(2)}</p>
        </div>
        <div className="card">
          <h3 className="text-gray-600 text-sm">Commissions Paid</h3>
          <p className="text-3xl font-bold text-orange-600">${parseFloat(stats?.totalCommissions || 0).toFixed(2)}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-8">
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Services Breakdown</h2>
          <Pie data={serviceData} />
        </div>
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Top Employee</h2>
          {stats?.topEmployee ? (
            <div>
              <p className="text-lg font-semibold">{stats.topEmployee.firstName} {stats.topEmployee.lastName}</p>
              <p className="text-gray-600">Customers: {stats.topEmployee.customerCount}</p>
              <p className="text-gray-600">Total Sales: ${parseFloat(stats.topEmployee.totalSales || 0).toFixed(2)}</p>
            </div>
          ) : (
            <p className="text-gray-500">No data yet</p>
          )}
        </div>
      </div>

      <div className="card">
        <h2 className="text-xl font-bold mb-4">Recent Pending Customers</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 text-left">Customer Name</th>
                <th className="px-4 py-2 text-left">Employee</th>
                <th className="px-4 py-2 text-left">Service</th>
                <th className="px-4 py-2 text-left">Amount</th>
                <th className="px-4 py-2 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {stats?.recentCustomers.map(customer => (
                <tr key={customer.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-2">{customer.name}</td>
                  <td className="px-4 py-2">{customer.employee.firstName} {customer.employee.lastName}</td>
                  <td className="px-4 py-2">{customer.service.name}</td>
                  <td className="px-4 py-2">${parseFloat(customer.saleAmount).toFixed(2)}</td>
                  <td className="px-4 py-2"><span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded">{customer.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
