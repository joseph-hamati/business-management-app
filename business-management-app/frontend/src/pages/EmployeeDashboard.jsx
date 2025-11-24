import React, { useEffect, useState } from 'react';
import { useAuth } from '../utils/AuthContext';
import api from '../utils/api';
import CustomerList from '../components/CustomerList';

const EmployeeDashboard = () => {
  const { user, logout } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [services, setServices] = useState([]); // To store available service types
  const [loadingCustomers, setLoadingCustomers] = useState(true);
  const [loadingServices, setLoadingServices] = useState(true);
  const [error, setError] = useState(null);
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    contact: '',
    serviceType: '',
    saleAmount: '',
    notes: '',
  });
  const [addCustomerMessage, setAddCustomerMessage] = useState('');

  useEffect(() => {
    fetchEmployeeCustomers();
    fetchServices();
  }, []);

  const fetchEmployeeCustomers = async () => {
    try {
      setLoadingCustomers(true);
      const res = await api.get('/customers/employee');
      setCustomers(res.data);
    } catch (err) {
      console.error('Error fetching employee customers:', err);
      setError('Failed to fetch your customers.');
    } finally {
      setLoadingCustomers(false);
    }
  };

  const fetchServices = async () => {
    try {
      setLoadingServices(true);
      const res = await api.get('/services'); // Fetch services from backend API
      setServices(res.data);
    } catch (err) {
      console.error('Error fetching services:', err);
      setError('Failed to fetch services.');
    } finally {
      setLoadingServices(false);
    }
  };

  const handleNewCustomerChange = (e) => {
    setNewCustomer({ ...newCustomer, [e.target.name]: e.target.value });
  };

  const handleAddCustomer = async (e) => {
    e.preventDefault();
    setAddCustomerMessage('');
    try {
      await api.post('/customers', newCustomer);
      setAddCustomerMessage('Customer added successfully! Awaiting admin approval.');
      setNewCustomer({ // Clear form
        name: '',
        contact: '',
        serviceType: '',
        saleAmount: '',
        notes: '',
      });
      fetchEmployeeCustomers(); // Refresh the list
    } catch (err) {
      console.error('Error adding customer:', err);
      setAddCustomerMessage(err.response?.data?.msg || 'Failed to add customer.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-4">Employee Dashboard</h1>
      <p className="text-gray-700">Welcome, Employee {user?.username || user?.id}!</p>
      <button
        onClick={logout}
        className="mt-4 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
      >
        Logout
      </button>

      {/* Quick Stats */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Total Customers Brought</h2>
          <p className="text-3xl text-indigo-600">{customers.length}</p> {/* Placeholder */}
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Total Sales Made</h2>
          <p className="text-3xl text-green-600">--</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Total Commission Earned</h2>
          <p className="text-3xl text-yellow-600">--</p>
        </div>
      </div>

      {/* Add New Customer Form */}
      <div className="mt-10 bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Add New Customer</h2>
        {addCustomerMessage && (
          <p className={`mb-4 ${addCustomerMessage.includes('successfully') ? 'text-green-600' : 'text-red-600'}`}>
            {addCustomerMessage}
          </p>
        )}
        <form onSubmit={handleAddCustomer} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">Customer Name</label>
            <input
              type="text"
              name="name"
              id="name"
              required
              value={newCustomer.name}
              onChange={handleNewCustomerChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="contact" className="block text-sm font-medium text-gray-700">Customer Phone/Email</label>
            <input
              type="text"
              name="contact"
              id="contact"
              required
              value={newCustomer.contact}
              onChange={handleNewCustomerChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="serviceType" className="block text-sm font-medium text-gray-700">Service Type</label>
            <select
              name="serviceType"
              id="serviceType"
              required
              value={newCustomer.serviceType}
              onChange={handleNewCustomerChange}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            >
              <option value="">Select a service</option>
              {loadingServices ? (
                <option>Loading services...</option>
              ) : (
                services.map((service) => (
                  <option key={service.id} value={service.name}>
                    {service.name}
                  </option>
                ))
              )}
            </select>
          </div>
          <div>
            <label htmlFor="saleAmount" className="block text-sm font-medium text-gray-700">Sale Amount</label>
            <input
              type="number"
              name="saleAmount"
              id="saleAmount"
              required
              value={newCustomer.saleAmount}
              onChange={handleNewCustomerChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-gray-700">Notes (Optional)</label>
            <textarea
              name="notes"
              id="notes"
              rows="3"
              value={newCustomer.notes}
              onChange={handleNewCustomerChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            ></textarea>
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Add Customer
          </button>
        </form>
      </div>

      {/* Employee's Customers List */}
      <div className="mt-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Your Customers</h2>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        {loadingCustomers ? (
          <p>Loading your customers...</p>
        ) : (
          <CustomerList customers={customers} />
        )}
      </div>
    </div>
  );
};

export default EmployeeDashboard;
