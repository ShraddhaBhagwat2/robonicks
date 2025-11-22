import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

// API Base URL - Change this once to update all API calls
const API_BASE_URL = 'https://robonik-project-production.up.railway.app';

// Types
interface DistributorFormData {
  name: string;
  email: string;
  // password: string;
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

// Define search type options
type SearchType = 'code' | 'name' | 'dropdown';

const DistributorRegistration: React.FC = () => {
  const navigate = useNavigate();
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditSearchPopup, setShowEditSearchPopup] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [searchType, setSearchType] = useState<SearchType>('code');
  const [searchValue, setSearchValue] = useState('');
  const [searchResults, setSearchResults] = useState<Distributor[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [formData, setFormData] = useState<DistributorFormData>({
    name: '',
    email: '',
    // password: '',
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
  const [listSearchTerm, setListSearchTerm] = useState('');
  const [selectedDistributor, setSelectedDistributor] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  // Get auth token
  const getAuthToken = () => {
    return localStorage.getItem('token');
  };

  // Fetch distributors list
  const fetchDistributors = async () => {
    try {
      const token = getAuthToken();
      const response = await axios.get(`${API_BASE_URL}/dis/distributors`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDistributors(response.data);
    } catch (error: any) {
      console.error('Error fetching distributors:', error);
      const errorMessage = error.response?.data?.detail || 'Failed to load distributors list';
      showError(errorMessage);
    }
  };

  useEffect(() => {
    fetchDistributors();
  }, []);

  // Show error popup at top of screen
  const showError = (message: string) => {
    setError(message);
    // Auto-hide error after 5 seconds
    setTimeout(() => {
      setError('');
    }, 5000);
  };

  // Show success popup at top of screen
  const showSuccess = (message: string) => {
    setSuccess(message);
    // Auto-hide success after 3 seconds
    setTimeout(() => {
      setSuccess('');
    }, 3000);
  };

  // Filter distributors based on search term for the list
  const filteredDistributors = distributors.filter(distributor =>
    distributor.code.toLowerCase().includes(listSearchTerm.toLowerCase()) ||
    distributor.name.toLowerCase().includes(listSearchTerm.toLowerCase()) ||
    distributor.email.toLowerCase().includes(listSearchTerm.toLowerCase()) ||
    distributor.mobile.includes(listSearchTerm)
  );

  // Filter distributors for dropdown search
  const filteredDropdownDistributors = distributors.filter(distributor =>
    distributor.code.toLowerCase().includes(selectedDistributor.toLowerCase()) ||
    distributor.name.toLowerCase().includes(selectedDistributor.toLowerCase())
  );

  const handleAddNew = () => {
    setShowAddForm(true);
    setError('');
    setSuccess('');
  };

  const handleEdit = () => {
    setShowEditSearchPopup(true);
    setError('');
    setSuccess('');
    setSearchValue('');
    setSelectedDistributor('');
    setSearchResults([]);
    setShowSearchResults(false);
    setShowDropdown(false);
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (searchType === 'dropdown' && !selectedDistributor) {
      showError('Please select a distributor from the dropdown');
      return;
    }
    
    if ((searchType === 'code' || searchType === 'name') && !searchValue.trim()) {
      showError(`Please enter a ${searchType === 'code' ? 'distributor code' : 'distributor name'}`);
      return;
    }

    setIsLoading(true);
    setError('');
    setSearchResults([]);
    setShowSearchResults(false);

    try {
      const token = getAuthToken();
      let url = '';

      if (searchType === 'code') {
        url = `${API_BASE_URL}/dis/dist/${searchValue.toUpperCase()}`;
        const response = await axios.get(url, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        const distributorData = response.data;
        setSearchResults([distributorData]);
        setShowSearchResults(true);
      } else if (searchType === 'name') {
        url = `${API_BASE_URL}/dis/dist/name/${encodeURIComponent(searchValue)}`;
        const response = await axios.get(url, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        setSearchResults(response.data);
        setShowSearchResults(true);
      } else if (searchType === 'dropdown') {
        // Find the selected distributor from the list
        const selected = distributors.find(d => 
          d.code === selectedDistributor.split(' - ')[0] || d.name === selectedDistributor.split(' - ')[1]
        );
        if (selected) {
          setSearchResults([selected]);
          setShowSearchResults(true);
        }
      }
    } catch (error: any) {
      console.error('Search error:', error);
      let errorMessage = 'Failed to search distributors. Please try again.';
      
      if (error.response) {
        if (error.response.status === 404) {
          errorMessage = 'No distributors found. Please check your search criteria.';
        } else if (error.response.status === 403) {
          errorMessage = 'You do not have permission to access distributor data.';
        } else if (error.response.status === 400) {
          errorMessage = error.response.data.detail || 'Invalid search request.';
        } else if (error.response.data?.detail) {
          errorMessage = error.response.data.detail;
        }
      } else if (error.request) {
        errorMessage = 'Network error. Please check your connection and try again.';
      }
      
      showError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectDistributor = (distributor: Distributor) => {
    setEditingDistributor(distributor);
    setFormData({
      name: distributor.name,
      email: distributor.email,
      // password: '',
      mobile: distributor.mobile,
      address1: distributor.address1 || '',
      address2: distributor.address2 || '',
      address3: distributor.address3 || '',
      address4: distributor.address4 || '',
      pin: distributor.pin || ''
    });
    setShowEditSearchPopup(false);
    setShowEditForm(true);
    setSearchResults([]);
    setShowSearchResults(false);
  };

  const handleDropdownSelect = (distributor: Distributor) => {
    setSelectedDistributor(`${distributor.code} - ${distributor.name}`);
    setShowDropdown(false);
    
    // Auto-search when a distributor is selected from dropdown
    setSearchType('dropdown');
    setSearchResults([distributor]);
    setShowSearchResults(true);
  };

  const handleDropdownItemClick = (distributor: Distributor) => {
    setEditingDistributor(distributor);
    setFormData({
      name: distributor.name,
      email: distributor.email,
      // password: '',
      mobile: distributor.mobile,
      address1: distributor.address1 || '',
      address2: distributor.address2 || '',
      address3: distributor.address3 || '',
      address4: distributor.address4 || '',
      pin: distributor.pin || ''
    });
    setShowEditSearchPopup(false);
    setShowEditForm(true);
    setSearchResults([]);
    setShowSearchResults(false);
    setShowDropdown(false);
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
          `${API_BASE_URL}/dis/dist/${editingDistributor.code}`,
          formData,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        showSuccess('Distributor updated successfully!');
      } else {
        const response = await axios.post(
          `${API_BASE_URL}/dis/dist`,
          formData,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        showSuccess(`Distributor created successfully! Code: ${response.data.code}`);
      }

      setFormData({
        name: '',
        email: '',
        // password: '',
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
        setSearchValue('');
        setSelectedDistributor('');
      }, 2000);

    } catch (error: any) {
      console.error('Form submission error:', error);
      let errorMessage = 'An error occurred. Please try again.';
      
      if (error.response) {
        if (error.response.status === 400) {
          errorMessage = error.response.data.detail || 'Validation error. Please check your input.';
        } else if (error.response.status === 403) {
          errorMessage = 'Permission denied. Only superadmin can perform this action.';
        } else if (error.response.status === 404) {
          errorMessage = 'Distributor not found.';
        } else if (error.response.status === 409) {
          errorMessage = error.response.data.detail || 'A distributor with this email already exists.';
        } else if (error.response.data?.detail) {
          errorMessage = error.response.data.detail;
        }
      } else if (error.request) {
        errorMessage = 'Network error. Please check your connection and try again.';
      }
      
      showError(errorMessage);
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
      await axios.delete(`${API_BASE_URL}/dis/dist/del/${distributorCode}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      showSuccess(`Distributor ${distributorCode} deleted successfully!`);
      fetchDistributors();
    } catch (error: any) {
      console.error('Delete error:', error);
      let errorMessage = 'Failed to delete distributor.';
      
      if (error.response) {
        if (error.response.status === 404) {
          errorMessage = 'Distributor not found. It may have been already deleted.';
        } else if (error.response.status === 403) {
          errorMessage = 'Permission denied. Only superadmin can delete distributors.';
        } else if (error.response.data?.detail) {
          errorMessage = error.response.data.detail;
        }
      }
      
      showError(errorMessage);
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
    setShowEditSearchPopup(false);
    setShowEditForm(false);
    setSearchValue('');
    setSelectedDistributor('');
    setSearchResults([]);
    setShowSearchResults(false);
    setShowDropdown(false);
    setFormData({
      name: '',
      email: '',
      // password: '',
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
      {/* Top Screen Error Popup */}
      {error && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-[100] w-full max-w-md">
          <div className="bg-red-50 border border-red-200 rounded-xl shadow-lg p-4 flex items-center animate-fade-in-down">
            <svg className="w-5 h-5 text-red-500 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-red-700 font-medium flex-1">{error}</span>
            <button
              onClick={() => setError('')}
              className="text-red-500 hover:text-red-700 ml-3 flex-shrink-0"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Top Screen Success Popup */}
      {success && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-[100] w-full max-w-md">
          <div className="bg-green-50 border border-green-200 rounded-xl shadow-lg p-4 flex items-center animate-fade-in-down">
            <svg className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-green-700 font-medium flex-1">{success}</span>
            <button
              onClick={() => setSuccess('')}
              className="text-green-500 hover:text-green-700 ml-3 flex-shrink-0"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
          <div className="flex items-center">
            <button
              onClick={handleBackToIvd}
              className="flex items-center text-blue-600 hover:text-blue-800 transition duration-200 font-medium bg-white px-4 py-2 rounded-lg shadow-sm hover:shadow-md border border-blue-200 hover:border-blue-300"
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
              className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-xl hover:from-green-700 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-green-300 transition duration-200 font-medium shadow-lg flex items-center transform hover:scale-105"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Edit Distributor
            </button>
            <button
              onClick={handleAddNew}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-300 transition duration-200 font-medium shadow-lg flex items-center transform hover:scale-105"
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
          <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-blue-500 transform hover:scale-105 transition duration-200">
            <div className="flex items-center">
              <div className="bg-blue-100 p-3 rounded-xl">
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

          <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-green-500 transform hover:scale-105 transition duration-200">
            <div className="flex items-center">
              <div className="bg-green-100 p-3 rounded-xl">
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

          <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-purple-500 transform hover:scale-105 transition duration-200">
            <div className="flex items-center">
              <div className="bg-purple-100 p-3 rounded-xl">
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

        {/* Edit Search Popup */}
        {showEditSearchPopup && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-2xl w-full transform transition-all duration-300 scale-95 hover:scale-100">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Find Distributor</h2>
                <p className="text-gray-600 mt-2">Search by code, name, or select from dropdown</p>
              </div>

              {/* Search Type Toggle */}
              <div className="flex mb-6 bg-gray-100 rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => setSearchType('code')}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium transition duration-200 ${
                    searchType === 'code'
                      ? 'bg-white text-green-600 shadow-sm border border-green-200'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Search by Code
                </button>
                <button
                  type="button"
                  onClick={() => setSearchType('name')}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium transition duration-200 ${
                    searchType === 'name'
                      ? 'bg-white text-green-600 shadow-sm border border-green-200'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Search by Name
                </button>
                <button
                  type="button"
                  onClick={() => setSearchType('dropdown')}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium transition duration-200 ${
                    searchType === 'dropdown'
                      ? 'bg-white text-green-600 shadow-sm border border-green-200'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Select from List
                </button>
              </div>

              <form onSubmit={handleSearchSubmit}>
                <div className="mb-6">
                  <label htmlFor="searchValue" className="block text-sm font-medium text-gray-700 mb-3">
                    {searchType === 'code' 
                      ? 'Distributor Code *' 
                      : searchType === 'name'
                      ? 'Distributor Name *'
                      : 'Select Distributor *'}
                  </label>
                  
                  {searchType === 'dropdown' ? (
                    <div className="relative">
                      <input
                        type="text"
                        value={selectedDistributor}
                        onChange={(e) => {
                          setSelectedDistributor(e.target.value);
                          setShowDropdown(true);
                        }}
                        onFocus={() => setShowDropdown(true)}
                        className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-200 font-medium text-lg"
                        placeholder="Type to search distributors..."
                      />
                      <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                      
                      {showDropdown && filteredDropdownDistributors.length > 0 && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                          {filteredDropdownDistributors.map((distributor) => (
                            <div
                              key={distributor.code}
                              className="px-4 py-3 hover:bg-green-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition duration-150"
                              onClick={() => {
                                handleDropdownSelect(distributor);
                                handleDropdownItemClick(distributor);
                              }}
                            >
                              <div className="flex justify-between items-center">
                                <span className="font-medium text-gray-900">{distributor.name}</span>
                                <span className="text-sm bg-gradient-to-r from-blue-500 to-blue-600 text-white px-2 py-1 rounded-full">
                                  {distributor.code}
                                </span>
                              </div>
                              <p className="text-sm text-gray-600 mt-1">{distributor.email}</p>
                              <p className="text-xs text-gray-500 mt-1">{distributor.mobile}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="relative">
                      <input
                        type="text"
                        id="searchValue"
                        value={searchValue}
                        onChange={(e) => setSearchValue(searchType === 'code' ? e.target.value.toUpperCase() : e.target.value)}
                        required
                        className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-200 font-medium text-lg"
                        placeholder={searchType === 'code' ? "D0001" : "Enter distributor name"}
                      />
                      <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      </div>
                    </div>
                  )}
                  
                  <p className="text-sm text-gray-500 mt-2">
                    {searchType === 'code' 
                      ? "Enter the unique distributor code (e.g., D0001, D0002)"
                      : searchType === 'name'
                      ? "Enter full or partial distributor name (case insensitive)"
                      : "Select a distributor from the dropdown list"}
                  </p>
                </div>

                {/* Search Results */}
                {showSearchResults && (
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">
                      Search Results ({searchResults.length})
                    </h3>
                    <div className="space-y-3 max-h-60 overflow-y-auto">
                      {searchResults.map((distributor) => (
                        <div
                          key={distributor.code}
                          className="bg-gradient-to-r from-gray-50 to-green-50 border border-green-200 rounded-xl p-4 hover:from-green-50 hover:to-emerald-50 hover:border-green-300 transition duration-200 cursor-pointer transform hover:scale-105"
                          onClick={() => handleSelectDistributor(distributor)}
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-gray-900">{distributor.name}</span>
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                                  {distributor.code}
                                </span>
                              </div>
                              <p className="text-sm text-gray-600 mt-1">{distributor.email}</p>
                              <p className="text-sm text-gray-600">{distributor.mobile}</p>
                              <p className="text-xs text-gray-500 mt-1">
                                {distributor.address1}, {distributor.pin}
                              </p>
                            </div>
                            <svg className="w-5 h-5 text-green-600 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex space-x-4">
                  <button
                    type="button"
                    onClick={resetForms}
                    className="flex-1 bg-gradient-to-r from-gray-500 to-gray-600 text-white py-3 px-4 rounded-xl hover:from-gray-600 hover:to-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-300 transition duration-200 font-medium shadow-lg transform hover:scale-105"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading || 
                      (searchType === 'code' && !searchValue.trim()) ||
                      (searchType === 'name' && !searchValue.trim()) ||
                      (searchType === 'dropdown' && !selectedDistributor)
                    }
                    className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 px-4 rounded-xl hover:from-green-700 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-green-300 transition duration-200 font-medium shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 disabled:hover:scale-100"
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
                      'Search Distributor'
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
                  className="text-gray-400 hover:text-gray-600 transition duration-200 p-2 hover:bg-gray-100 rounded-lg"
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
                    {/* <input
                      type="password"
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      required={!showEditForm}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                      placeholder={showEditForm ? "Enter new password to update" : "Enter password"}
                    /> */}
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
                    className="flex-1 bg-gradient-to-r from-gray-500 to-gray-600 text-white py-4 px-6 rounded-xl hover:from-gray-600 hover:to-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-300 transition duration-200 font-medium shadow-lg transform hover:scale-105"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 px-6 rounded-xl hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-300 transition duration-200 font-medium shadow-lg disabled:opacity-50 transform hover:scale-105 disabled:hover:scale-100"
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
                  value={listSearchTerm}
                  onChange={(e) => setListSearchTerm(e.target.value)}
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
                className="mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-2 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition duration-200 font-medium transform hover:scale-105"
              >
                Add New Distributor
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gradient-to-r from-gray-50 to-blue-50">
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
                    <tr key={distributor.code} className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition duration-150">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gradient-to-r from-blue-500 to-blue-600 text-white">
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
                          className="bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 px-4 py-2 rounded-lg transition duration-200 transform hover:scale-105"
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