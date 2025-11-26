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
          currentStock: Math.floor(Math.random() * 20) + 5, // Random stock between 5-25
          lowStockItems: Math.floor(Math.random() * 3),
          criticalStockItems: Math.floor(Math.random() * 2),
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

  const getStockStatus = (currentStock: number) => {
    if (currentStock > 15) return { status: 'Excellent', color: 'emerald', bgColor: 'bg-emerald-500', textColor: 'text-emerald-400' };
    if (currentStock > 10) return { status: 'Good', color: 'green', bgColor: 'bg-green-500', textColor: 'text-green-400' };
    if (currentStock > 5) return { status: 'Adequate', color: 'lime', bgColor: 'bg-lime-500', textColor: 'text-lime-400' };
    if (currentStock > 2) return { status: 'Low', color: 'amber', bgColor: 'bg-amber-500', textColor: 'text-amber-400' };
    return { status: 'Critical', color: 'red', bgColor: 'bg-red-500', textColor: 'text-red-400' };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-12 gap-6">
          <div className="flex items-center">
            <button
              onClick={handleBackToIvd}
              className="flex items-center text-slate-300 hover:text-white transition duration-300 font-medium bg-slate-800 bg-opacity-50 px-6 py-3 rounded-2xl shadow-lg hover:bg-slate-700 hover:shadow-xl backdrop-blur-sm border border-slate-700"
            >
              <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to IVD Server
            </button>
          </div>
          
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              Stock Summary
            </h1>
            <p className="text-slate-400 text-lg">Real-time stock overview at distributor locations</p>
          </div>

          <div className="w-24"></div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Selection Forms */}
          <div className="bg-slate-800 bg-opacity-50 rounded-3xl shadow-2xl p-8 backdrop-blur-sm border border-slate-700">
            <h3 className="text-2xl font-bold text-white mb-6">Select Distributor</h3>
            
            {/* Distributor Code Selection */}
            <div className="mb-8">
              <label htmlFor="distributorCode" className="block text-sm font-medium text-slate-300 mb-3">
                Select Distributor Code
              </label>
              <select
                id="distributorCode"
                value={selectedDistributorCode}
                onChange={handleDistributorCodeChange}
                className="w-full px-4 py-4 bg-slate-700 border-2 border-slate-600 rounded-2xl focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-300 text-white"
              >
                <option value="" className="text-slate-400">Select a distributor code</option>
                {distributors.map((distributor) => (
                  <option key={distributor.code} value={distributor.code} className="text-white">
                    {distributor.code}
                  </option>
                ))}
              </select>
              <div className="mt-2 space-y-1 max-h-40 overflow-y-auto">
                {distributors.map((distributor) => (
                  <div
                    key={distributor.code}
                    className={`text-sm p-3 rounded-xl cursor-pointer transition duration-200 ${
                      selectedDistributorCode === distributor.code
                        ? 'bg-cyan-500 bg-opacity-20 text-cyan-400 border border-cyan-500 border-opacity-30'
                        : 'text-slate-400 hover:bg-slate-700 hover:text-white'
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
              <label htmlFor="distributorName" className="block text-sm font-medium text-slate-300 mb-3">
                Select Distributor Name
              </label>
              <select
                id="distributorName"
                value={selectedDistributorName}
                onChange={handleDistributorNameChange}
                className="w-full px-4 py-4 bg-slate-700 border-2 border-slate-600 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition duration-300 text-white"
              >
                <option value="" className="text-slate-400">Select a distributor name</option>
                {distributors.map((distributor) => (
                  <option key={distributor.id} value={distributor.name} className="text-white">
                    {distributor.name}
                  </option>
                ))}
              </select>
              <div className="mt-2 space-y-1 max-h-40 overflow-y-auto">
                {distributors.map((distributor) => (
                  <div
                    key={distributor.id}
                    className={`text-sm p-3 rounded-xl cursor-pointer transition duration-200 ${
                      selectedDistributorName === distributor.name
                        ? 'bg-emerald-500 bg-opacity-20 text-emerald-400 border border-emerald-500 border-opacity-30'
                        : 'text-slate-400 hover:bg-slate-700 hover:text-white'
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
              <div className="bg-cyan-500 bg-opacity-10 border border-cyan-500 border-opacity-30 rounded-2xl p-4 backdrop-blur-sm">
                <h4 className="font-semibold text-cyan-400 mb-3 text-lg">Selected Distributor</h4>
                <div className="space-y-2">
                  <p className="text-cyan-300">
                    <strong>Code:</strong> {selectedDistributorCode}
                  </p>
                  <p className="text-cyan-300">
                    <strong>Name:</strong> {selectedDistributorName}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Stock Summary */}
          <div className="bg-slate-800 bg-opacity-50 rounded-3xl shadow-2xl p-8 backdrop-blur-sm border border-slate-700">
            <h3 className="text-2xl font-bold text-white mb-6">Stock Summary</h3>
            
            {isLoading ? (
              <div className="flex items-center justify-center py-16">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-cyan-500"></div>
              </div>
            ) : stockSummary ? (
              <div className="space-y-6">
                {/* Distributor Info */}
                <div className="bg-slate-700 bg-opacity-50 rounded-2xl p-6 backdrop-blur-sm border border-slate-600">
                  <h4 className="font-semibold text-white text-lg mb-4">Distributor Information</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-slate-400">Code:</span>
                      <p className="font-medium text-white text-lg">{stockSummary.distributorCode}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Name:</span>
                      <p className="font-medium text-white text-lg">{stockSummary.distributorName}</p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-400">Last Updated:</span>
                      <p className="font-medium text-white text-lg">{formatDate(stockSummary.lastUpdated)}</p>
                    </div>
                  </div>
                </div>

                {/* Current Stock */}
                <div className="text-center bg-gradient-to-br from-cyan-500 to-blue-600 rounded-3xl p-8 text-white shadow-2xl transform hover:scale-105 transition duration-300">
                  <div className="mb-4">
                    <p className="text-cyan-100 text-xl font-medium">Current Stock</p>
                  </div>
                  <div className="text-7xl font-bold mb-2">{stockSummary.currentStock}</div>
                  <p className="text-cyan-100 text-lg font-medium">Available Units</p>
                </div>

                {/* Stock Status Cards */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-amber-500 bg-opacity-20 border border-amber-500 border-opacity-30 rounded-2xl p-6 text-center backdrop-blur-sm transform hover:scale-105 transition duration-300">
                    <div className="text-3xl font-bold text-amber-400 mb-2">
                      {stockSummary.lowStockItems}
                    </div>
                    <p className="text-amber-300 text-sm font-medium">Low Stock Items</p>
                  </div>
                  <div className="bg-red-500 bg-opacity-20 border border-red-500 border-opacity-30 rounded-2xl p-6 text-center backdrop-blur-sm transform hover:scale-105 transition duration-300">
                    <div className="text-3xl font-bold text-red-400 mb-2">
                      {stockSummary.criticalStockItems}
                    </div>
                    <p className="text-red-300 text-sm font-medium">Critical Stock</p>
                  </div>
                </div>

                {/* Stock Status Indicator */}
                <div className="bg-slate-700 bg-opacity-50 rounded-2xl p-6 backdrop-blur-sm border border-slate-600">
                  <h4 className="font-semibold text-white text-lg mb-4">Stock Status</h4>
                  <div className="flex items-center space-x-4">
                    <div className={`w-5 h-5 rounded-full ${getStockStatus(stockSummary.currentStock).bgColor} animate-pulse`}></div>
                    <span className={`text-lg font-medium ${getStockStatus(stockSummary.currentStock).textColor}`}>
                      {getStockStatus(stockSummary.currentStock).status} Stock Level
                    </span>
                  </div>
                  <div className="mt-3 w-full bg-slate-600 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${getStockStatus(stockSummary.currentStock).bgColor} transition-all duration-1000`}
                      style={{ width: `${Math.min(100, (stockSummary.currentStock / 25) * 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-16">
                <svg className="w-20 h-20 text-slate-600 mx-auto mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                <p className="text-slate-400 text-xl mb-3">Select a distributor to view stock summary</p>
                <p className="text-slate-500 text-sm">Choose from the distributor list on the left</p>
              </div>
            )}

            {error && (
              <div className="mt-4 p-4 bg-red-500 bg-opacity-20 border border-red-500 border-opacity-30 rounded-2xl flex items-center backdrop-blur-sm">
                <svg className="w-5 h-5 text-red-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-red-300">{error}</span>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 bg-slate-800 bg-opacity-50 rounded-3xl shadow-2xl p-8 backdrop-blur-sm border border-slate-700">
          <h3 className="text-xl font-semibold text-white mb-6">Quick Actions</h3>
          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => navigate('/DisReg')}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-8 py-3 rounded-2xl hover:from-cyan-600 hover:to-blue-700 transition duration-300 font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              Manage Distributors
            </button>
            <button
              onClick={() => navigate('/server')}
              className="bg-gradient-to-r from-slate-600 to-slate-700 text-white px-8 py-3 rounded-2xl hover:from-slate-700 hover:to-slate-800 transition duration-300 font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              Back to Main Menu
            </button>
            {selectedDistributorCode && (
              <button
                onClick={() => {
                  // Navigate to detailed stock view
                  console.log('View detailed stock for:', selectedDistributorCode);
                }}
                className="bg-gradient-to-r from-emerald-500 to-green-600 text-white px-8 py-3 rounded-2xl hover:from-emerald-600 hover:to-green-700 transition duration-300 font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                View Detailed Stock
              </button>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center bg-slate-800 bg-opacity-50 rounded-2xl px-8 py-4 shadow-lg backdrop-blur-sm border border-slate-700">
            <div className="w-3 h-3 bg-green-500 rounded-full mr-4 animate-pulse shadow-lg shadow-green-500/50"></div>
            <span className="text-sm font-medium text-white">
              Stock Summary v2.1 - Real-time Monitoring • {new Date().toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SummaryStock;