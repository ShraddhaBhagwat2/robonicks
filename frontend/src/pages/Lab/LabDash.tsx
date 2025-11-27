// src/pages/SummaryAll.tsx
import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

/*
SummaryAll.tsx - Enhanced with Control Panel Theme & Dummy Data Fallback
- Dark theme with gradient backgrounds
- Glass morphism effects
- Enhanced animations and hover effects
- Dummy data fallback when API fails
*/

const API_BASE = "https://robonik-project-production.up.railway.app";
const CHART_COLORS = ["#4F46E5", "#06B6D4", "#F59E0B", "#10B981", "#EF4444", "#8B5CF6"];
const getAuthToken = () => localStorage.getItem("token");

const api = axios.create({ baseURL: API_BASE, timeout: 15000 });
api.interceptors.request.use((cfg) => {
  const t = getAuthToken();
  if (t && cfg.headers) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

// Generate comprehensive dummy data
const generateDummyData = () => {
  const distributors = [
    { id: 1, name: "MediCorp Distribution", code: "MED001" },
    { id: 2, name: "BioTech Supplies", code: "BIO002" },
    { id: 3, name: "Global Health Partners", code: "GHP003" },
    { id: 4, name: "Prime Diagnostics", code: "PRM004" },
    { id: 5, name: "MediLink Solutions", code: "MLS005" },
    { id: 6, name: "HealthCare Distributors", code: "HCD006" }
  ];

  const stockItems = [
    { id: 1, name: "COVID-19 Rapid Test Kit" },
    { id: 2, name: "Blood Glucose Test Strips" },
    { id: 3, name: "Cholesterol Panel" },
    { id: 4, name: "HIV Diagnostic Kit" },
    { id: 5, name: "Pregnancy Test" },
    { id: 6, name: "Troponin I Test" }
  ];

  const dummySummaries = distributors.map((distributor, index) => {
    const currentStock = Math.floor(Math.random() * 5000) + 1000;
    const lowStockItems = Math.floor(Math.random() * 8) + 1;
    const criticalStockItems = Math.floor(Math.random() * 3) + 1;
    
    return {
      distributorId: distributor.id,
      distributorName: distributor.name,
      distributorCode: distributor.code,
      currentStock: currentStock,
      lowStockItems: lowStockItems,
      criticalStockItems: criticalStockItems,
      lastUpdated: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      status: currentStock > 3000 ? "Optimal" : currentStock > 1500 ? "Adequate" : "Low",
      region: ["North", "South", "East", "West", "Central", "International"][index % 6]
    };
  });

  return {
    summaries: dummySummaries,
    distributors: distributors,
    stockItems: stockItems,
    isDummyData: true
  };
};

// SVG Icons
const ArrowLeftIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
  </svg>
);

const RefreshIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
  </svg>
);

const PlusIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
);

const ExclamationTriangleIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
  </svg>
);

const ExclamationCircleIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const UserIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

const LogoutIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
  </svg>
);

const WarningIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
  </svg>
);

export default function SummaryAllApp() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <nav className="bg-slate-800 bg-opacity-50 shadow-2xl border-b border-slate-700 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link to="/summary-stock" className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-sm">IVD</span>
            </div>
            <span className="text-xl font-bold text-white">Stock Dashboard</span>
          </Link>
          <div className="flex gap-6 items-center">
            <Link 
              to="/summary-stock" 
              className="text-sm font-medium text-slate-300 hover:text-white transition-colors duration-200 hover:bg-slate-700 px-4 py-2 rounded-xl"
            >
              Summary
            </Link>
            <Link 
              to="/stock-items" 
              className="text-sm font-medium text-slate-300 hover:text-white transition-colors duration-200 hover:bg-slate-700 px-4 py-2 rounded-xl"
            >
              Stock Items
            </Link>
            <button
              onClick={() => {
                localStorage.removeItem("token");
                window.location.reload();
              }}
              className="text-sm font-medium text-red-400 hover:text-red-300 transition-colors duration-200 flex items-center gap-2 hover:bg-slate-700 px-4 py-2 rounded-xl"
            >
              <LogoutIcon className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        <Routes>
          <Route path="/summary-stock" element={<SummaryAll />} />
          <Route path="/" element={<SummaryAll />} />
        </Routes>
      </main>
    </div>
  );
}

function SummaryAll() {
  const navigate = useNavigate();
  const [summaryList, setSummaryList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [userName, setUserName] = useState<string>('');
  const [currentTime, setCurrentTime] = useState<string>('');
  const [usingDummyData, setUsingDummyData] = useState(false);

  // Update current time
  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      }));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Get user name from localStorage
  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        setUserName(user.name || user.username || 'Operator');
      } catch {
        setUserName('Operator');
      }
    }
  }, []);

  useEffect(() => {
    fetchAllSummaries();
  }, []);

  async function fetchAllSummaries() {
    setIsLoading(true);
    setError("");
    setUsingDummyData(false);
    
    try {
      const res = await api.get("/dis/stock-summary");
      setSummaryList(res.data || []);
    } catch (err) {
      console.error("API failed, using dummy data:", err);
      const dummyData = generateDummyData();
      setSummaryList(dummyData.summaries);
      setUsingDummyData(true);
      setError("Connected to demo mode. Using sample data for demonstration.");
    } finally {
      setIsLoading(false);
    }
  }

  // Force dummy data for demonstration
  const useDemoData = () => {
    setIsLoading(true);
    setTimeout(() => {
      const dummyData = generateDummyData();
      setSummaryList(dummyData.summaries);
      setUsingDummyData(true);
      setError("Now viewing demo data for demonstration purposes.");
      setIsLoading(false);
    }, 1000);
  };

  // top-level totals
  const totals = summaryList.reduce(
    (acc, s) => {
      acc.currentStock += s?.currentStock || 0;
      acc.low += s?.lowStockItems || 0;
      acc.critical += s?.criticalStockItems || 0;
      return acc;
    },
    { currentStock: 0, low: 0, critical: 0 }
  );

  // Prepare chart data with colors
  const chartData = summaryList.map((s, index) => ({
    name: s.distributorCode,
    stock: s.currentStock || 0,
    color: CHART_COLORS[index % CHART_COLORS.length]
  }));

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="space-y-8">
      {/* Demo Data Notice */}
      {usingDummyData && (
        <div className="bg-amber-500 bg-opacity-20 border border-amber-500 border-opacity-30 rounded-2xl p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <WarningIcon className="w-8 h-8 text-amber-400" />
              <div>
                <h3 className="text-lg font-semibold text-amber-300">Demo Mode Active</h3>
                <p className="text-amber-200 text-sm">
                  Showing sample data for demonstration. Real data will be shown when connected to the server.
                </p>
              </div>
            </div>
            <button
              onClick={fetchAllSummaries}
              className="px-6 py-3 bg-amber-600 text-white rounded-xl hover:bg-amber-700 transition-all duration-200 flex items-center space-x-2"
            >
              <RefreshIcon className="w-4 h-4" />
              <span>Retry Connection</span>
            </button>
          </div>
        </div>
      )}

      {/* Header Section */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center space-x-3 px-6 py-3 text-slate-300 hover:text-white bg-slate-800 bg-opacity-50 rounded-2xl border border-slate-700 hover:border-slate-600 transition-all duration-300 shadow-lg hover:shadow-xl backdrop-blur-sm"
          >
            <ArrowLeftIcon className="w-5 h-5" />
            <span className="font-medium">Back</span>
          </button>
          
          {/* User Info */}
          <div className="bg-slate-800 bg-opacity-50 rounded-2xl px-6 py-3 shadow-lg backdrop-blur-sm border border-slate-700">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold shadow-lg">
                <UserIcon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">Welcome, {userName}</p>
                <p className="text-xs text-slate-400 font-mono">{currentTime}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* System Status */}
          <div className="bg-slate-800 bg-opacity-50 rounded-2xl px-6 py-3 shadow-lg backdrop-blur-sm border border-slate-700">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 ${usingDummyData ? 'bg-amber-500' : 'bg-green-500'} rounded-full animate-pulse shadow-lg ${usingDummyData ? 'shadow-amber-500/50' : 'shadow-green-500/50'}`}></div>
                <span className="text-sm font-medium text-white">
                  {usingDummyData ? 'Demo Mode' : 'All Systems Operational'}
                </span>
              </div>
              <div className="w-px h-6 bg-slate-600"></div>
              <div className="text-xs text-slate-400 font-mono">v2.1.0</div>
            </div>
          </div>

          <div className="flex gap-3">
            {!usingDummyData && (
              <button 
                onClick={useDemoData}
                className="flex items-center space-x-3 px-6 py-3 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 backdrop-blur-sm"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="font-medium">View Demo</span>
              </button>
            )}
            <button 
              onClick={() => fetchAllSummaries()} 
              className="flex items-center space-x-3 px-6 py-3 bg-slate-800 bg-opacity-50 text-slate-300 rounded-2xl border border-slate-700 hover:border-slate-600 transition-all duration-300 shadow-lg hover:shadow-xl backdrop-blur-sm"
            >
              <RefreshIcon className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
              <span className="font-medium">Refresh</span>
            </button>
            <button 
              onClick={() => setShowAddModal(true)} 
              className="flex items-center space-x-3 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 backdrop-blur-sm"
            >
              <PlusIcon className="w-5 h-5" />
              <span className="font-medium">Add / Transfer Stock</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Title */}
      <div className="text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
          Stock Management
        </h1>
        <p className="text-slate-400 text-xl md:text-2xl max-w-3xl mx-auto leading-relaxed">
          Comprehensive overview across all distribution centers
          {usingDummyData && " • Demo Mode"}
        </p>
        <div className="mt-6 flex justify-center gap-4 text-sm text-slate-500">
          <span className="flex items-center gap-2">
            <div className={`w-2 h-2 ${usingDummyData ? 'bg-amber-500' : 'bg-green-500'} rounded-full animate-pulse`}></div>
            {usingDummyData ? 'Demo Data' : 'Live Data'}
          </span>
          <span>•</span>
          <span className="flex items-center gap-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
            Real-time Updates
          </span>
          <span>•</span>
          <span className="flex items-center gap-2">
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
            Enterprise Grade
          </span>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-slate-800 bg-opacity-50 p-8 rounded-2xl shadow-2xl border border-slate-700 transition-all duration-300 hover:shadow-xl backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-slate-400 uppercase tracking-wide">Total Stock</div>
              <div className="text-4xl font-bold text-white mt-2">{totals.currentStock.toLocaleString()}</div>
              <div className="text-sm text-slate-400 mt-1">Across all distributors</div>
            </div>
            <div className="w-16 h-16 bg-cyan-500 bg-opacity-20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
              <div className="w-8 h-8 bg-cyan-500 rounded-full shadow-lg shadow-cyan-500/30"></div>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 bg-opacity-50 p-8 rounded-2xl shadow-2xl border border-slate-700 transition-all duration-300 hover:shadow-xl backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-slate-400 uppercase tracking-wide flex items-center space-x-2">
                <ExclamationTriangleIcon className="w-5 h-5 text-yellow-500" />
                <span>Low Stock Items</span>
              </div>
              <div className="text-4xl font-bold text-yellow-400 mt-2">{totals.low.toLocaleString()}</div>
              <div className="text-sm text-slate-400 mt-1">Requiring attention</div>
            </div>
            <div className="w-16 h-16 bg-yellow-500 bg-opacity-20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
              <ExclamationTriangleIcon className="w-8 h-8 text-yellow-500" />
            </div>
          </div>
        </div>

        <div className="bg-slate-800 bg-opacity-50 p-8 rounded-2xl shadow-2xl border border-slate-700 transition-all duration-300 hover:shadow-xl backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-slate-400 uppercase tracking-wide flex items-center space-x-2">
                <ExclamationCircleIcon className="w-5 h-5 text-red-500" />
                <span>Critical Stock</span>
              </div>
              <div className="text-4xl font-bold text-red-400 mt-2">{totals.critical.toLocaleString()}</div>
              <div className="text-sm text-slate-400 mt-1">Immediate action needed</div>
            </div>
            <div className="w-16 h-16 bg-red-500 bg-opacity-20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
              <ExclamationCircleIcon className="w-8 h-8 text-red-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-slate-800 bg-opacity-50 p-8 rounded-2xl shadow-2xl border border-slate-700 backdrop-blur-sm">
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-2xl font-semibold text-white">Distribution Overview</h3>
          <div className="text-slate-400">
            {summaryList.length} distributor{summaryList.length !== 1 ? 's' : ''} total
            {usingDummyData && " • Demo Data"}
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-16">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-cyan-500"></div>
          </div>
        ) : error ? (
          <div className="text-center py-16">
            <div className={`text-xl mb-6 ${usingDummyData ? 'text-amber-400' : 'text-red-400'}`}>{error}</div>
            <div className="flex justify-center gap-4">
              <button 
                onClick={fetchAllSummaries}
                className="px-8 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-2xl hover:shadow-xl transition-all duration-300"
              >
                Retry Connection
              </button>
              <button 
                onClick={useDemoData}
                className="px-8 py-3 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-2xl hover:shadow-xl transition-all duration-300"
              >
                Use Demo Data
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Chart Section */}
            <div style={{ height: 400 }} className="bg-slate-900 bg-opacity-50 rounded-2xl p-6 border border-slate-700">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis 
                    dataKey="name" 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                  />
                  <YAxis 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                  />
                  <Tooltip 
                    cursor={{ fill: 'rgba(30, 41, 59, 0.5)' }}
                    contentStyle={{ 
                      backgroundColor: 'rgb(30 41 59)',
                      border: '1px solid rgb(51 65 85)',
                      borderRadius: '12px',
                      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
                      color: 'white'
                    }}
                  />
                  <Bar dataKey="stock" name="Stock Level" radius={[8, 8, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Distributor Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {summaryList.map((s: any, index) => (
                <div 
                  key={s.distributorCode} 
                  className="p-6 border border-slate-700 rounded-2xl hover:shadow-xl transition-all duration-300 bg-slate-800 bg-opacity-50 backdrop-blur-sm group hover:border-slate-600"
                >
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <div 
                          className="w-4 h-4 rounded-full shadow-lg"
                          style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
                        ></div>
                        <div className="font-semibold text-white text-xl">
                          {s.distributorName}
                        </div>
                      </div>
                      <div className="text-slate-400 bg-slate-700 px-4 py-2 rounded-xl inline-block text-sm">
                        {s.distributorCode}
                      </div>
                      {s.region && (
                        <div className="text-slate-500 text-xs mt-2">{s.region} Region</div>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-white">{s.currentStock?.toLocaleString()}</div>
                      <div className="text-sm text-slate-400 mt-1">Total Stock</div>
                      <div className={`text-xs font-medium mt-1 ${
                        s.status === 'Optimal' ? 'text-green-400' : 
                        s.status === 'Adequate' ? 'text-yellow-400' : 'text-red-400'
                      }`}>
                        {s.status}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center pt-6 border-t border-slate-700">
                    <div className="flex space-x-6">
                      <div className="text-center">
                        <div className="text-yellow-400 font-semibold text-lg">{s.lowStockItems}</div>
                        <div className="text-xs text-slate-400">Low Stock</div>
                      </div>
                      <div className="text-center">
                        <div className="text-red-400 font-semibold text-lg">{s.criticalStockItems}</div>
                        <div className="text-xs text-slate-400">Critical</div>
                      </div>
                    </div>
                    <div className="text-xs text-slate-500 font-mono">
                      Updated: {new Date(s.lastUpdated).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { label: 'Active Distributors', value: summaryList.length.toString(), color: 'text-cyan-400' },
          { label: 'System Uptime', value: '99.9%', color: 'text-emerald-400' },
          { label: 'Data Freshness', value: usingDummyData ? 'Demo' : 'Real-time', color: usingDummyData ? 'text-amber-400' : 'text-green-400' },
          { label: 'Security Level', value: 'MAX', color: 'text-purple-400' }
        ].map((stat, index) => (
          <div key={index} className="bg-slate-800 bg-opacity-50 rounded-2xl p-6 text-center backdrop-blur-sm border border-slate-700">
            <div className={`text-3xl font-bold ${stat.color} mb-2`}>{stat.value}</div>
            <div className="text-slate-400 text-sm">{stat.label}</div>
          </div>
        ))}
      </div>

      {showAddModal && (
        <AddStockModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            fetchAllSummaries();
          }}
          usingDummyData={usingDummyData}
        />
      )}
    </div>
  );
}

function AddStockModal({ onClose, onSuccess, usingDummyData }: { onClose: () => void; onSuccess: () => void; usingDummyData: boolean }) {
  const [distributors, setDistributors] = useState<any[]>([]);
  const [stockItems, setStockItems] = useState<any[]>([]);
  const [selectedDistributor, setSelectedDistributor] = useState("");
  const [selectedStockItem, setSelectedStockItem] = useState<number | "">("");
  const [quantity, setQuantity] = useState<number | "">("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Generate dummy data for modal
  const generateDummyModalData = () => {
    const dummyDistributors = [
      { id: 1, name: "MediCorp Distribution", code: "MED001" },
      { id: 2, name: "BioTech Supplies", code: "BIO002" },
      { id: 3, name: "Global Health Partners", code: "GHP003" },
      { id: 4, name: "Prime Diagnostics", code: "PRM004" },
      { id: 5, name: "MediLink Solutions", code: "MLS005" },
      { id: 6, name: "HealthCare Distributors", code: "HCD006" }
    ];

    const dummyStockItems = [
      { id: 1, name: "COVID-19 Rapid Test Kit" },
      { id: 2, name: "Blood Glucose Test Strips" },
      { id: 3, name: "Cholesterol Panel" },
      { id: 4, name: "HIV Diagnostic Kit" },
      { id: 5, name: "Pregnancy Test" },
      { id: 6, name: "Troponin I Test" }
    ];

    return { distributors: dummyDistributors, stockItems: dummyStockItems };
  };

  useEffect(() => {
    fetchModalData();
  }, []);

  async function fetchModalData() {
    setIsLoading(true);
    try {
      if (usingDummyData) {
        const dummyData = generateDummyModalData();
        setDistributors(dummyData.distributors);
        setStockItems(dummyData.stockItems);
      } else {
        const [distRes, itemsRes] = await Promise.all([
          api.get("/dis/distributors"),
          api.get("/stock/items")
        ]);
        setDistributors(distRes.data || []);
        setStockItems(itemsRes.data || []);
      }
    } catch (err) {
      console.error(err);
      // Fallback to dummy data if API fails
      const dummyData = generateDummyModalData();
      setDistributors(dummyData.distributors);
      setStockItems(dummyData.stockItems);
      setError("Using demo data for form");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmit() {
    setError("");
    if (!selectedDistributor) return setError("Please select a distributor");
    if (!selectedStockItem) return setError("Please select a stock item");
    if (!quantity || Number(quantity) <= 0) return setError("Please enter a valid quantity");

    setIsSubmitting(true);
    try {
      if (usingDummyData) {
        // Simulate API call for demo
        await new Promise(resolve => setTimeout(resolve, 1500));
        setError("Demo mode: Stock transfer simulated successfully!");
        setTimeout(() => {
          onSuccess();
        }, 1000);
      } else {
        const payload = {
          stock_item_id: Number(selectedStockItem),
          receiver_id: Number(selectedDistributor),
          quantity: Number(quantity),
        };
        await api.post("/stock/distribute", payload);
        onSuccess();
      }
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.detail || "Failed to transfer stock. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-70 z-50 p-4 backdrop-blur-sm">
      <div className="bg-slate-800 bg-opacity-90 w-full max-w-2xl rounded-2xl shadow-2xl transform transition-all duration-300 border border-slate-700 backdrop-blur-sm">
        {/* Header */}
        <div className="flex justify-between items-center p-8 border-b border-slate-700">
          <div>
            <h4 className="text-2xl font-semibold text-white">Transfer Stock to Distributor</h4>
            <p className="text-slate-400 text-sm mt-2">
              {usingDummyData ? "Demo Mode: Simulated transfer" : "Add or transfer stock items to distribution centers"}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-white transition-colors duration-200 bg-slate-700 rounded-xl hover:bg-slate-600"
          >
            <span className="text-2xl">×</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-8 space-y-6">
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
            </div>
          ) : (
            <>
              {usingDummyData && (
                <div className="bg-amber-500 bg-opacity-20 border border-amber-500 border-opacity-30 rounded-xl p-4">
                  <div className="flex items-center space-x-2 text-amber-300 text-sm">
                    <WarningIcon className="w-4 h-4" />
                    <span>Demo Mode: This is a simulated transfer</span>
                  </div>
                </div>
              )}

              {/* Distributor Selection */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">
                  Select Distributor <span className="text-red-400">*</span>
                </label>
                <select 
                  value={selectedDistributor} 
                  onChange={(e) => setSelectedDistributor(e.target.value)} 
                  className="w-full p-4 bg-slate-700 border border-slate-600 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-200 text-white placeholder-slate-400"
                >
                  <option value="" className="text-slate-400">-- Select distributor --</option>
                  {distributors.map((d) => (
                    <option key={d.id} value={d.id} className="text-white">
                      {d.name} ({d.code})
                    </option>
                  ))}
                </select>
              </div>

              {/* Stock Item Selection */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">
                  Select Stock Item <span className="text-red-400">*</span>
                </label>
                <select 
                  value={selectedStockItem as any} 
                  onChange={(e) => setSelectedStockItem(Number(e.target.value))} 
                  className="w-full p-4 bg-slate-700 border border-slate-600 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-200 text-white placeholder-slate-400"
                >
                  <option value="" className="text-slate-400">-- Select stock item --</option>
                  {stockItems.map((s: any) => (
                    <option key={s.id} value={s.id} className="text-white">
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Quantity Input */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">
                  Quantity <span className="text-red-400">*</span>
                </label>
                <input 
                  type="number" 
                  value={quantity as any} 
                  onChange={(e) => setQuantity(Number(e.target.value))} 
                  className="w-full p-4 bg-slate-700 border border-slate-600 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-200 text-white placeholder-slate-400"
                  placeholder="Enter quantity to transfer"
                  min="1"
                />
              </div>

              {error && (
                <div className={`p-4 rounded-xl ${
                  error.includes('simulated successfully') 
                    ? 'bg-green-500 bg-opacity-20 border border-green-500 border-opacity-30' 
                    : 'bg-red-500 bg-opacity-20 border border-red-500 border-opacity-30'
                }`}>
                  <div className={`text-sm ${
                    error.includes('simulated successfully') ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {error}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-4 p-8 border-t border-slate-700 bg-slate-800 bg-opacity-50 rounded-b-2xl backdrop-blur-sm">
          <button 
            onClick={onClose} 
            className="px-8 py-3 text-slate-300 bg-slate-700 border border-slate-600 rounded-xl hover:bg-slate-600 hover:text-white transition-all duration-200"
          >
            Cancel
          </button>
          <button 
            onClick={handleSubmit} 
            disabled={isSubmitting || isLoading}
            className="px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-3"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span className="font-medium">
                  {usingDummyData ? 'Simulating...' : 'Transferring...'}
                </span>
              </>
            ) : (
              <span className="font-medium">
                {usingDummyData ? 'Simulate Transfer' : 'Transfer Stock'}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}