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
}

interface Distributor {
  id: number;
  name: string;
  email: string;
  mobile: string;
  code: string;
  address1: string;
  address2: string;
  address3: string;
  address4: string;
  pin: string;
}

const DistributorRegistration: React.FC = () => {
  const navigate = useNavigate();
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditCodePopup, setShowEditCodePopup] = useState(false);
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
  const [searchTerm, setSearchTerm] = useState('');

  // Get auth token
  const getAuthToken = () => {
    return localStorage.getItem('token');
  };

  // Fetch distributors list
  const fetchDistributors = async () => {
    try {
      const token = getAuthToken();
      const response = await axios.get('https://robonik-project-production.up.railway.app/dis/distributors', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDistributors(response.data);
    } catch (error) {
      console.error('Error fetching distributors:', error);
      setError('Failed to load distributors list');
    }
  };

  useEffect(() => {
    fetchDistributors();
  }, []);

  // Filter distributors based on search term
  const filteredDistributors = distributors.filter(distributor =>
    distributor.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    distributor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    distributor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    distributor.mobile.includes(searchTerm)
  );

  const handleAddNew = () => {
    setShowAddForm(true);
    setError('');
    setSuccess('');
  };

  const handleEdit = () => {
    setShowEditCodePopup(true);
    setError('');
    setSuccess('');
  };

  const handleEditCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const token = getAuthToken();
      const response = await axios.get(
        `https://robonik-project-production.up.railway.app/dis/dist/${distributorCode}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      const distributorData = response.data;
      setEditingDistributor(distributorData);
      
      setFormData({
        name: distributorData.name,
        email: distributorData.email,
        password: '',
        mobile: distributorData.mobile,
        address1: distributorData.address1 || '',
        address2: distributorData.address2 || '',
        address3: distributorData.address3 || '',
        address4: distributorData.address4 || '',
        pin: distributorData.pin || ''
      });
      
      setShowEditCodePopup(false);
      setShowEditForm(true);
    } catch (error: any) {
      if (error.response?.status === 404) {
        setError('Distributor not found. Please check the distributor code.');
      } else if (error.response?.status === 403) {
        setError('You do not have permission to access this distributor.');
      } else {
        setError('Failed to fetch distributor details. Please try again.');
      }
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
        await axios.put(
          `https://robonik-project-production.up.railway.app/dis/dist/${editingDistributor.code}`,
          formData,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        setSuccess('Distributor updated successfully!');
      } else {
        const response = await axios.post(
          'https://robonik-project-production.up.railway.app/dis/dist',
          formData,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        setSuccess(`Distributor created successfully! Code: ${response.data.code}`);
      }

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
      
      setTimeout(() => {
        setShowAddForm(false);
        setShowEditForm(false);
        setEditingDistributor(null);
        setDistributorCode('');
        setSuccess('');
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

  const handleDeleteDistributor = async (distributorCode: string, distributorName: string) => {
    if (!window.confirm(`Are you sure you want to delete distributor "${distributorName}" (${distributorCode})?`)) {
      return;
    }

    try {
      const token = getAuthToken();
      await axios.delete(`https://robonik-project-production.up.railway.app/dis/dist/del/${distributorCode}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccess(`Distributor ${distributorCode} deleted successfully!`);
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

  const resetForms = () => {
    setShowAddForm(false);
    setShowEditCodePopup(false);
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
  };

  const handleBackToIvd = () => {
    navigate('/server');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
          <div className="flex items-center">
            <button
              onClick={handleBackToIvd}
              className="flex items-center text-blue-600 hover:text-blue-800 transition duration-200 font-medium bg-white px-4 py-2 rounded-lg shadow-sm hover:shadow-md"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to IVD Server
            </button>
          </div>
          
          <div className="text-center lg:text-left">
            <h1 className="text-4xl font-bold text-gray-900 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Distributor Management
            </h1>
            <p className="text-gray-600 mt-2">Manage distributor accounts and registrations</p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleEdit}
              className="bg-green-600 text-white px-6 py-3 rounded-xl hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-300 transition duration-200 font-medium shadow-lg flex items-center"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Edit Distributor
            </button>
            <button
              onClick={handleAddNew}
              className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300 transition duration-200 font-medium shadow-lg flex items-center"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add New
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
            <div className="flex items-center">
              <div className="bg-blue-100 p-3 rounded-lg">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Distributors</p>
                <p className="text-2xl font-bold text-gray-900">{distributors.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
            <div className="flex items-center">
              <div className="bg-green-100 p-3 rounded-lg">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active</p>
                <p className="text-2xl font-bold text-gray-900">{distributors.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500">
            <div className="flex items-center">
              <div className="bg-purple-100 p-3 rounded-lg">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">This Month</p>
                <p className="text-2xl font-bold text-gray-900">+{distributors.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Success/Error Messages */}
        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center">
            <svg className="w-5 h-5 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-green-700">{success}</span>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center">
            <svg className="w-5 h-5 text-red-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-red-700">{error}</span>
          </div>
        )}

        {/* Edit Code Popup */}
        {showEditCodePopup && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full transform transition-all duration-300 scale-95 hover:scale-100">
              <div className="text-center mb-2">
                <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Find Distributor</h2>
                <p className="text-gray-600 mt-2">Enter distributor code to edit</p>
              </div>
              <form onSubmit={handleEditCodeSubmit}>
                <div className="mb-6">
                  <label htmlFor="distributorCode" className="block text-sm font-medium text-gray-700 mb-3">
                    Distributor Code *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id="distributorCode"
                      value={distributorCode}
                      onChange={(e) => setDistributorCode(e.target.value.toUpperCase())}
                      required
                      className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-200 uppercase font-medium text-lg"
                      placeholder="D0001"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">Enter the unique distributor code (e.g., D0001, D0002)</p>
                </div>
                <div className="flex space-x-4">
                  <button
                    type="button"
                    onClick={resetForms}
                    className="flex-1 bg-gray-500 text-white py-3 px-4 rounded-xl hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-300 transition duration-200 font-medium shadow-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading || !distributorCode.trim()}
                    className="flex-1 bg-gradient-to-r from-green-600 to-green-700 text-white py-3 px-4 rounded-xl hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-green-300 transition duration-200 font-medium shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <div className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Searching...
                      </div>
                    ) : (
                      'Find Distributor'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Add/Edit Form */}
        {(showAddForm || showEditForm) && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto transform transition-all duration-300 scale-95 hover:scale-100">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-3xl font-bold text-gray-900">
                    {showAddForm ? 'Add New Distributor' : `Edit Distributor - ${editingDistributor?.code}`}
                  </h2>
                  <p className="text-gray-600 mt-1">
                    {showAddForm ? 'Create a new distributor account' : 'Update distributor information'}
                  </p>
                </div>
                <button
                  onClick={resetForms}
                  className="text-gray-400 hover:text-gray-600 transition duration-200"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={(e) => handleFormSubmit(e, showEditForm)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                      placeholder="Enter full name"
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                      placeholder="Enter email address"
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                      Password {showEditForm && <span className="text-gray-500 text-sm">(leave blank to keep current)</span>}
                    </label>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      required={!showEditForm}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                      placeholder={showEditForm ? "Enter new password to update" : "Enter password"}
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="mobile" className="block text-sm font-medium text-gray-700">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      id="mobile"
                      name="mobile"
                      value={formData.mobile}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                      placeholder="Enter mobile number"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="address1" className="block text-sm font-medium text-gray-700">
                    Address Line 1 *
                  </label>
                  <input
                    type="text"
                    id="address1"
                    name="address1"
                    value={formData.address1}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                    placeholder="Enter primary address"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label htmlFor="address2" className="block text-sm font-medium text-gray-700">
                      Address Line 2
                    </label>
                    <input
                      type="text"
                      id="address2"
                      name="address2"
                      value={formData.address2}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                      placeholder="Street, Area"
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="address3" className="block text-sm font-medium text-gray-700">
                      Address Line 3
                    </label>
                    <input
                      type="text"
                      id="address3"
                      name="address3"
                      value={formData.address3}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                      placeholder="Landmark"
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="address4" className="block text-sm font-medium text-gray-700">
                      Address Line 4
                    </label>
                    <input
                      type="text"
                      id="address4"
                      name="address4"
                      value={formData.address4}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                      placeholder="City, State"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="pin" className="block text-sm font-medium text-gray-700">
                    PIN Code *
                  </label>
                  <input
                    type="text"
                    id="pin"
                    name="pin"
                    value={formData.pin}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                    placeholder="Enter PIN code"
                  />
                </div>

                <div className="flex space-x-4 pt-4">
                  <button
                    type="button"
                    onClick={resetForms}
                    className="flex-1 bg-gray-500 text-white py-4 px-6 rounded-xl hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-300 transition duration-200 font-medium shadow-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 px-6 rounded-xl hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-300 transition duration-200 font-medium shadow-lg disabled:opacity-50"
                  >
                    {isLoading ? (
                      <div className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Processing...
                      </div>
                    ) : (
                      showAddForm ? 'Create Distributor' : 'Update Distributor'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Distributors List */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">All Distributors</h3>
              <p className="text-gray-600 mt-1">Manage all registered distributors</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
              <div className="relative flex-1 sm:w-64">
                <input
                  type="text"
                  placeholder="Search distributors..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-2 pl-10 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                />
                <svg className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>

          {filteredDistributors.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <p className="text-gray-500 text-lg">No distributors found</p>
              <p className="text-gray-400 mt-2">Get started by adding your first distributor</p>
              <button
                onClick={handleAddNew}
                className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-xl hover:bg-blue-700 transition duration-200 font-medium"
              >
                Add New Distributor
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Code</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Mobile</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Address</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredDistributors.map((distributor) => (
                    <tr key={distributor.code} className="hover:bg-gray-50 transition duration-150">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                          {distributor.code}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {distributor.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {distributor.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {distributor.mobile}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        <div className="max-w-xs truncate" title={`${distributor.address1}, ${distributor.address2}, ${distributor.address3}, ${distributor.address4} - ${distributor.pin}`}>
                          {distributor.address1}, {distributor.pin}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => handleDeleteDistributor(distributor.code, distributor.name)}
                          className="text-red-600 hover:text-red-900 bg-red-50 hover:bg-red-100 px-3 py-1 rounded-lg transition duration-200"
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