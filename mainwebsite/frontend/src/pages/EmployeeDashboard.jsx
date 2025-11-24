import React, { useState, useEffect } from 'react';
import { employeeAPI } from '../utils/api';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export const EmployeeDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await employeeAPI.getDashboardStats();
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

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Employee Dashboard</h1>

      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="card">
          <h3 className="text-gray-600 text-sm">Total Customers</h3>
          <p className="text-3xl font-bold text-blue-600">{stats?.totalCustomers || 0}</p>
        </div>
        <div className="card">
          <h3 className="text-gray-600 text-sm">Total Sales</h3>
          <p className="text-3xl font-bold text-green-600">${parseFloat(stats?.totalSales || 0).toFixed(2)}</p>
        </div>
        <div className="card">
          <h3 className="text-gray-600 text-sm">Total Commission</h3>
          <p className="text-3xl font-bold text-purple-600">${parseFloat(stats?.totalCommission || 0).toFixed(2)}</p>
        </div>
        <div className="card">
          <h3 className="text-gray-600 text-sm">Pending Tasks</h3>
          <p className="text-3xl font-bold text-orange-600">{stats?.pendingTasks || 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-8">
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Task Progress</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Pending & In Progress</span>
              <span className="font-bold">{stats?.pendingTasks || 0}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '30%' }}></div>
            </div>
            <div className="flex justify-between">
              <span>Completed</span>
              <span className="font-bold">{stats?.completedTasks || 0}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-green-500 h-2 rounded-full" style={{ width: '70%' }}></div>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-bold mb-4">Recent Customers</h2>
          {stats?.recentCustomers.length > 0 ? (
            <ul className="space-y-2">
              {stats.recentCustomers.map(customer => (
                <li key={customer.id} className="text-sm border-b pb-2">
                  <p className="font-semibold">{customer.name}</p>
                  <p className="text-gray-600">{customer.service.name} - ${parseFloat(customer.saleAmount).toFixed(2)}</p>
                  <span className={`text-xs px-2 py-1 rounded ${
                    customer.status === 'approved' ? 'bg-green-100 text-green-800' :
                    customer.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {customer.status}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500">No customers added yet</p>
          )}
        </div>
      </div>
    </div>
  );
};
