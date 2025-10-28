import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

// Types
interface DistributorFormData {
  name: string;
  email: string;
  password: string;
  mobile: string;
  address1: string;
  address2: string;
  address3: string;
  address4: string;
  pin: string;
  code?: string;
}

interface Distributor {
  id: number;
  name: string;
  email: string;
  mobile: string;
  code: string;
}

const DistributorRegistration: React.FC = () => {
  const navigate = useNavigate();
  const [showActionPopup, setShowActionPopup] = useState(true);
  const [showEditCodePopup, setShowEditCodePopup] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [distributorCode, setDistributorCode] = useState('');
  const [formData, setFormData] = useState<DistributorFormData>({
    name: '',
    email: '',
    password: '',
    mobile: '',
    address1: '',
    address2: '',
    address3: '',
    address4: '',
    pin: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [distributors, setDistributors] = useState<Distributor[]>([]);
  const [editingDistributor, setEditingDistributor] = useState<Distributor | null>(null);

  // Get auth token
  const getAuthToken = () => {
    return localStorage.getItem('token');
  };

  // Fetch distributors list
  const fetchDistributors = async () => {
    try {
      const token = getAuthToken();
      // You'll need to create this endpoint
      const response = await axios.get('https://robonik-project-production.up.railway.app//dis/dist', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDistributors(response.data);
    } catch (error) {
      console.error('Error fetching distributors:', error);
    }
  };

  useEffect(() => {
    fetchDistributors();
  }, []);

  const handleActionSelect = (action: 'add' | 'edit') => {
    setShowActionPopup(false);
    if (action === 'add') {
      setShowAddForm(true);
    } else {
      setShowEditCodePopup(true);
    }
  };

  const handleEditCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const token = getAuthToken();
      // Verify distributor exists and get details
      const response = await axios.get(`https://robonik-project-production.up.railway.app/dis/dist/${distributorCode}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setEditingDistributor(response.data);
      setFormData({
        name: response.data.name,
        email: response.data.email,
        password: '', // Don't pre-fill password for security
        mobile: response.data.mobile,
        address1: response.data.address1,
        address2: response.data.address2,
        address3: response.data.address3,
        address4: response.data.address4,
        pin: response.data.pin,
        code: response.data.code
      });
      setShowEditCodePopup(false);
      setShowEditForm(true);
    } catch (error: any) {
      setError('Distributor not found. Please check the code.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent, isEdit: boolean) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = getAuthToken();
      
      if (isEdit && editingDistributor) {
        // Update distributor
        await axios.put(
          `https://robonik-project-production.up.railway.app/dis/dist/${editingDistributor.id}`,
          formData,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        setSuccess('Distributor updated successfully!');
      } else {
        // Create new distributor
        const response = await axios.post(
          'https://robonik-project-production.up.railway.app/dis/dist',
          formData,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        setSuccess(`Distributor created successfully! Code: ${response.data.code}`);
      }

      // Reset form and refresh list
      setFormData({
        name: '',
        email: '',
        password: '',
        mobile: '',
        address1: '',
        address2: '',
        address3: '',
        address4: '',
        pin: ''
      });
      fetchDistributors();
      
      // Close forms after delay
      setTimeout(() => {
        setShowAddForm(false);
        setShowEditForm(false);
        setShowActionPopup(true);
      }, 2000);

    } catch (error: any) {
      if (error.response?.status === 400) {
        setError(error.response.data.detail || 'Validation error');
      } else if (error.response?.status === 403) {
        setError('Permission denied. Only superadmin can perform this action.');
      } else if (error.response?.status === 404) {
        setError('Distributor not found.');
      } else {
        setError('An error occurred. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteDistributor = async (distributorId: number) => {
    if (!window.confirm('Are you sure you want to delete this distributor?')) {
      return;
    }

    try {
      const token = getAuthToken();
      await axios.delete(`https://robonik-project-production.up.railway.app/dis/dist/del/${distributorId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccess('Distributor deleted successfully!');
      fetchDistributors();
    } catch (error: any) {
      setError('Failed to delete distributor.');
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const resetFlow = () => {
    setShowActionPopup(true);
    setShowEditCodePopup(false);
    setShowAddForm(false);
    setShowEditForm(false);
    setDistributorCode('');
    setFormData({
      name: '',
      email: '',
      password: '',
      mobile: '',
      address1: '',
      address2: '',
      address3: '',
      address4: '',
      pin: ''
    });
    setEditingDistributor(null);
    setError('');
    setSuccess('');
  };

  const handleBackToIvd = () => {
    navigate('/ivd-server');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={handleBackToIvd}
            className="flex items-center text-blue-600 hover:text-blue-800 transition duration-200 font-medium"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to IVD Server
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Distributor Registration</h1>
          <div className="w-24"></div> {/* Spacer for alignment */}
        </div>

        {/* Action Selection Popup */}
        {showActionPopup && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Select Action</h2>
              <div className="space-y-4">
                <button
                  onClick={() => handleActionSelect('add')}
                  className="w-full bg-blue-600 text-white py-4 px-6 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-300 transition duration-200 text-lg font-semibold"
                >
                  Add New Distributor
                </button>
                <button
                  onClick={() => handleActionSelect('edit')}
                  className="w-full bg-green-600 text-white py-4 px-6 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-4 focus:ring-green-300 transition duration-200 text-lg font-semibold"
                >
                  Edit Distributor
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Code Popup */}
        {showEditCodePopup && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Enter Distributor Code</h2>
              <form onSubmit={handleEditCodeSubmit}>
                <div className="mb-6">
                  <label htmlFor="distributorCode" className="block text-sm font-medium text-gray-700 mb-2">
                    Distributor Code
                  </label>
                  <input
                    type="text"
                    id="distributorCode"
                    value={distributorCode}
                    onChange={(e) => setDistributorCode(e.target.value)}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter unique distributor code"
                  />
                </div>
                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-700 text-sm">{error}</p>
                  </div>
                )}
                <div className="flex space-x-4">
                  <button
                    type="button"
                    onClick={resetFlow}
                    className="flex-1 bg-gray-500 text-white py-3 px-4 rounded-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-300 transition duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-300 transition duration-200 disabled:opacity-50"
                  >
                    {isLoading ? 'Searching...' : 'Submit'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Add/Edit Form */}
        {(showAddForm || showEditForm) && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                {showAddForm ? 'Add New Distributor' : 'Edit Distributor'}
              </h2>

              {success && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-green-700">{success}</p>
                </div>
              )}

              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-700">{error}</p>
                </div>
              )}

              <form onSubmit={(e) => handleFormSubmit(e, showEditForm)}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                      Name *
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                      Password {showEditForm && '(leave blank to keep unchanged)'}
                    </label>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      required={!showEditForm}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label htmlFor="mobile" className="block text-sm font-medium text-gray-700 mb-1">
                      Mobile *
                    </label>
                    <input
                      type="tel"
                      id="mobile"
                      name="mobile"
                      value={formData.mobile}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="mb-6">
                  <label htmlFor="address1" className="block text-sm font-medium text-gray-700 mb-1">
                    Address Line 1 *
                  </label>
                  <input
                    type="text"
                    id="address1"
                    name="address1"
                    value={formData.address1}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div>
                    <label htmlFor="address2" className="block text-sm font-medium text-gray-700 mb-1">
                      Address Line 2
                    </label>
                    <input
                      type="text"
                      id="address2"
                      name="address2"
                      value={formData.address2}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label htmlFor="address3" className="block text-sm font-medium text-gray-700 mb-1">
                      Address Line 3
                    </label>
                    <input
                      type="text"
                      id="address3"
                      name="address3"
                      value={formData.address3}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label htmlFor="address4" className="block text-sm font-medium text-gray-700 mb-1">
                      Address Line 4
                    </label>
                    <input
                      type="text"
                      id="address4"
                      name="address4"
                      value={formData.address4}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="mb-6">
                  <label htmlFor="pin" className="block text-sm font-medium text-gray-700 mb-1">
                    PIN Code *
                  </label>
                  <input
                    type="text"
                    id="pin"
                    name="pin"
                    value={formData.pin}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="flex space-x-4">
                  <button
                    type="button"
                    onClick={resetFlow}
                    className="flex-1 bg-gray-500 text-white py-3 px-4 rounded-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-300 transition duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300 transition duration-200 disabled:opacity-50"
                  >
                    {isLoading ? 'Processing...' : (showAddForm ? 'Create Distributor' : 'Update Distributor')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Distributors List */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Existing Distributors</h3>
          {distributors.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No distributors found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Code
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Mobile
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {distributors.map((distributor) => (
                    <tr key={distributor.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {distributor.code}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {distributor.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {distributor.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {distributor.mobile}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => handleDeleteDistributor(distributor.id)}
                          className="text-red-600 hover:text-red-900 ml-4"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DistributorRegistration;