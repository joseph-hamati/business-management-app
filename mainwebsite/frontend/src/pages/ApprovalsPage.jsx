import React, { useState, useEffect } from 'react';
import { adminAPI } from '../utils/api';

export const ApprovalsPage = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [approving, setApproving] = useState(null);

  useEffect(() => {
    fetchPendingCustomers();
  }, []);

  const fetchPendingCustomers = async () => {
    try {
      const response = await adminAPI.getPendingCustomers();
      setCustomers(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch customers');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (customerId) => {
    setApproving(customerId);
    try {
      await adminAPI.approveCustomer(customerId);
      setCustomers(customers.filter(c => c.id !== customerId));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to approve customer');
    } finally {
      setApproving(null);
    }
  };

  const handleReject = async (customerId) => {
    setApproving(customerId);
    try {
      await adminAPI.rejectCustomer(customerId);
      setCustomers(customers.filter(c => c.id !== customerId));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to reject customer');
    } finally {
      setApproving(null);
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Customer Approvals</h1>

      {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}

      {customers.length === 0 ? (
        <div className="card text-center text-gray-500">
          <p>No pending customer submissions</p>
        </div>
      ) : (
        <div className="space-y-4">
          {customers.map(customer => (
            <div key={customer.id} className="card">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-gray-600 text-sm">Customer Name</p>
                  <p className="text-lg font-semibold">{customer.name}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Contact</p>
                  <p className="text-sm">{customer.email || 'N/A'} | {customer.phone || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Service</p>
                  <p className="font-semibold">{customer.service.name}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Amount</p>
                  <p className="text-lg font-semibold text-green-600">${parseFloat(customer.saleAmount).toFixed(2)}</p>
                </div>
              </div>

              {customer.notes && (
                <div className="mb-4 p-3 bg-gray-100 rounded">
                  <p className="text-sm text-gray-600"><strong>Notes:</strong> {customer.notes}</p>
                </div>
              )}

              <div className="text-sm text-gray-500 mb-4">
                <p>Submitted by: {customer.employee.firstName} {customer.employee.lastName}</p>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => handleApprove(customer.id)}
                  disabled={approving === customer.id}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded disabled:opacity-50"
                >
                  {approving === customer.id ? 'Processing...' : 'Approve'}
                </button>
                <button
                  onClick={() => handleReject(customer.id)}
                  disabled={approving === customer.id}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded disabled:opacity-50"
                >
                  {approving === customer.id ? 'Processing...' : 'Reject'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
