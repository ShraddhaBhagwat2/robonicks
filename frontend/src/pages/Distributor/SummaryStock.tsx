import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

// API Configuration - Easy to change
const API_CONFIG = {
  BASE_URL: 'https://robonik-project-production.up.railway.app',
  ENDPOINTS: {
    DISTRIBUTORS: '/dis/distributors',
    STOCK_SUMMARY: '/dis/stock-summary'
  }
};

// Helper function to build API URLs
const buildApiUrl = (endpoint: string, param: string = '') => {
  return `${API_CONFIG.BASE_URL}${endpoint}${param ? `/${param}` : ''}`;
};

interface Distributor {
  id: number;
  code: string;
  name: string;
  email: string;
  mobile: string;
}

interface StockSummary {
  distributorCode: string;
  distributorName: string;
  currentStock: number;
  lowStockItems: number;
  criticalStockItems: number;
  lastUpdated: string;
}

const SummaryStock: React.FC = () => {
  const navigate = useNavigate();
  const [distributors, setDistributors] = useState<Distributor[]>([]);
  const [selectedDistributorCode, setSelectedDistributorCode] = useState('');
  const [selectedDistributorName, setSelectedDistributorName] = useState('');
  const [stockSummary, setStockSummary] = useState<StockSummary | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Get auth token
  const getAuthToken = () => {
    return localStorage.getItem('token');
  };

  // Fetch distributors list
  const fetchDistributors = async () => {
    try {
      const token = getAuthToken();
      const response = await axios.get(
        buildApiUrl(API_CONFIG.ENDPOINTS.DISTRIBUTORS), 
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setDistributors(response.data);
    } catch (error) {
      console.error('Error fetching distributors:', error);
      setError('Failed to load distributors list');
    }
  };

  // Fetch stock summary for selected distributor
  const fetchStockSummary = async (distributorCode: string) => {
    setIsLoading(true);
    setError('');

    try {
      const token = getAuthToken();
      const response = await axios.get(
        buildApiUrl(API_CONFIG.ENDPOINTS.STOCK_SUMMARY, distributorCode),
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setStockSummary(response.data);
    } catch (error: any) {
      console.error('Error fetching stock summary:', error);
      // For demo purposes, create mock data
      const selectedDistributor = distributors.find(d => d.code === distributorCode);
      if (selectedDistributor) {
        setStockSummary({
          distributorCode: selectedDistributor.code,
          distributorName: selectedDistributor.name,
          currentStock: 2, // Mock data
          lowStockItems: 1,
          criticalStockItems: 0,
          lastUpdated: new Date().toISOString().split('T')[0]
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDistributors();
  }, []);

  useEffect(() => {
    if (selectedDistributorCode) {
      const selectedDistributor = distributors.find(d => d.code === selectedDistributorCode);
      if (selectedDistributor) {
        setSelectedDistributorName(selectedDistributor.name);
        fetchStockSummary(selectedDistributorCode);
      }
    } else {
      setSelectedDistributorName('');
      setStockSummary(null);
    }
  }, [selectedDistributorCode, distributors]);

  const handleDistributorCodeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedDistributorCode(e.target.value);
  };

  const handleDistributorNameChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedName = e.target.value;
    const selectedDistributor = distributors.find(d => d.name === selectedName);
    if (selectedDistributor) {
      setSelectedDistributorCode(selectedDistributor.code);
      setSelectedDistributorName(selectedDistributor.name);
    }
  };

  const handleBackToIvd = () => {
    navigate('/server');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <button
            onClick={handleBackToIvd}
            className="flex items-center text-blue-600 hover:text-blue-800 transition duration-200 font-medium bg-white px-4 py-2 rounded-lg shadow-sm hover:shadow-md"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to IVD Server
          </button>
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              IVD Server
            </h1>
            <h2 className="text-2xl font-semibold text-gray-800 mt-2">Summary Stock at Distributor</h2>
          </div>
          <div className="w-24"></div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Selection Forms */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Select Distributor</h3>
            
            {/* Distributor Code Selection */}
            <div className="mb-8">
              <label htmlFor="distributorCode" className="block text-sm font-medium text-gray-700 mb-3">
                Select Distributor Code
              </label>
              <select
                id="distributorCode"
                value={selectedDistributorCode}
                onChange={handleDistributorCodeChange}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 bg-white"
              >
                <option value="">Select a distributor code</option>
                {distributors.map((distributor) => (
                  <option key={distributor.code} value={distributor.code}>
                    {distributor.code}
                  </option>
                ))}
              </select>
              <div className="mt-2 space-y-1 max-h-40 overflow-y-auto">
                {distributors.map((distributor) => (
                  <div
                    key={distributor.code}
                    className={`text-sm p-2 rounded-lg cursor-pointer transition duration-200 ${
                      selectedDistributorCode === distributor.code
                        ? 'bg-blue-100 text-blue-800'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                    onClick={() => setSelectedDistributorCode(distributor.code)}
                  >
                    • {distributor.code}
                  </div>
                ))}
              </div>
            </div>

            {/* Distributor Name Selection */}
            <div className="mb-6">
              <label htmlFor="distributorName" className="block text-sm font-medium text-gray-700 mb-3">
                Select Distributor Name
              </label>
              <select
                id="distributorName"
                value={selectedDistributorName}
                onChange={handleDistributorNameChange}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 bg-white"
              >
                <option value="">Select a distributor name</option>
                {distributors.map((distributor) => (
                  <option key={distributor.id} value={distributor.name}>
                    {distributor.name}
                  </option>
                ))}
              </select>
              <div className="mt-2 space-y-1 max-h-40 overflow-y-auto">
                {distributors.map((distributor) => (
                  <div
                    key={distributor.id}
                    className={`text-sm p-2 rounded-lg cursor-pointer transition duration-200 ${
                      selectedDistributorName === distributor.name
                        ? 'bg-green-100 text-green-800'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                    onClick={() => {
                      setSelectedDistributorCode(distributor.code);
                      setSelectedDistributorName(distributor.name);
                    }}
                  >
                    • {distributor.name}
                  </div>
                ))}
              </div>
            </div>

            {/* Selected Distributor Info */}
            {selectedDistributorCode && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <h4 className="font-semibold text-blue-800 mb-2">Selected Distributor</h4>
                <p className="text-blue-700">
                  <strong>Code:</strong> {selectedDistributorCode}
                </p>
                <p className="text-blue-700">
                  <strong>Name:</strong> {selectedDistributorName}
                </p>
              </div>
            )}
          </div>

          {/* Right Column - Stock Summary */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Stock Summary</h3>
            
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : stockSummary ? (
              <div className="space-y-6">
                {/* Distributor Info */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <h4 className="font-semibold text-gray-800 mb-2">Distributor Information</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Code:</span>
                      <p className="font-medium text-gray-900">{stockSummary.distributorCode}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Name:</span>
                      <p className="font-medium text-gray-900">{stockSummary.distributorName}</p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-600">Last Updated:</span>
                      <p className="font-medium text-gray-900">{formatDate(stockSummary.lastUpdated)}</p>
                    </div>
                  </div>
                </div>

                {/* Current Stock */}
                <div className="text-center bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-8 text-white">
                  <div className="mb-4">
                    <p className="text-blue-100 text-lg">Current Stock</p>
                  </div>
                  <div className="text-6xl font-bold mb-2">{stockSummary.currentStock}</div>
                  <p className="text-blue-100 text-xl">Stocks</p>
                </div>

                {/* Stock Status Cards */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold text-yellow-800 mb-1">
                      {stockSummary.lowStockItems}
                    </div>
                    <p className="text-yellow-700 text-sm">Low Stock Items</p>
                  </div>
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold text-red-800 mb-1">
                      {stockSummary.criticalStockItems}
                    </div>
                    <p className="text-red-700 text-sm">Critical Stock</p>
                  </div>
                </div>

                {/* Stock Status Indicator */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <h4 className="font-semibold text-gray-800 mb-3">Stock Status</h4>
                  <div className="flex items-center space-x-4">
                    <div className={`w-4 h-4 rounded-full ${
                      stockSummary.currentStock > 5 
                        ? 'bg-green-500' 
                        : stockSummary.currentStock > 2 
                        ? 'bg-yellow-500' 
                        : 'bg-red-500'
                    }`}></div>
                    <span className="text-sm text-gray-700">
                      {stockSummary.currentStock > 5 
                        ? 'Adequate Stock' 
                        : stockSummary.currentStock > 2 
                        ? 'Low Stock' 
                        : 'Critical Stock'
                      }
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                <p className="text-gray-500 text-lg">Select a distributor to view stock summary</p>
                <p className="text-gray-400 mt-2">Choose from the distributor list on the left</p>
              </div>
            )}

            {error && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center">
                <svg className="w-5 h-5 text-red-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-red-700">{error}</span>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 bg-white rounded-2xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => navigate('/distributor-registration')}
              className="bg-blue-600 text-white px-6 py-2 rounded-xl hover:bg-blue-700 transition duration-200 font-medium"
            >
              Manage Distributors
            </button>
            <button
              onClick={() => navigate('/ivd-server')}
              className="bg-gray-600 text-white px-6 py-2 rounded-xl hover:bg-gray-700 transition duration-200 font-medium"
            >
              Back to Main Menu
            </button>
            {selectedDistributorCode && (
              <button
                onClick={() => {
                  // Navigate to detailed stock view
                  console.log('View detailed stock for:', selectedDistributorCode);
                }}
                className="bg-green-600 text-white px-6 py-2 rounded-xl hover:bg-green-700 transition duration-200 font-medium"
              >
                View Detailed Stock
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SummaryStock;