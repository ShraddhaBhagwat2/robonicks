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

const API_BASE = "http://127.0.0.1:8000/api";
const CHART_COLORS = ["#4F46E5", "#06B6D4", "#F59E0B", "#10B981", "#EF4444", "#8B5CF6"];
const getAuthToken = () => localStorage.getItem("token");

const api = axios.create({ baseURL: API_BASE, timeout: 15000 });
api.interceptors.request.use((cfg) => {
  const t = getAuthToken();
  if (t && cfg.headers) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

// Generate comprehensive dummy data matching the image structure
const generateDummyData = () => {
  const labs = [
    { id: 1, name: "Central Diagnostic Lab", code: "CDL001", state: "Maharashtra", region: "West" },
    { id: 2, name: "Metro Health Lab", code: "MHL002", state: "Delhi", region: "North" },
    { id: 3, name: "Sunrise Pathology", code: "SPL003", state: "Karnataka", region: "South" },
    { id: 4, name: "City Medical Lab", code: "CML004", state: "Tamil Nadu", region: "South" },
    { id: 5, name: "Regional Diagnostic Center", code: "RDC005", state: "Gujarat", region: "West" },
    { id: 6, name: "Advanced Testing Lab", code: "ATL006", state: "Uttar Pradesh", region: "North" }
  ];

  const dummySummaries = labs.map((lab, index) => {
    const stockOpen = Math.floor(Math.random() * 500) + 100; // mm tests
    const stockPack = Math.floor(Math.random() * 50) + 10; // n packs
    const average = Math.floor(Math.random() * 200) + 50; // average tests
    const negatives = Math.floor(Math.random() * 20) + 1; // no. of negatives
    const consumptionPattern = ["High", "Medium", "Low", "Medium", "High", "Low"][index % 6];
    
    return {
      labId: lab.id,
      labName: lab.name,
      labCode: lab.code,
      state: lab.state,
      region: lab.region,
      stockOpen: stockOpen,
      stockPack: stockPack,
      average: average,
      negatives: negatives,
      lastUpdated: new Date().toISOString(),
      status: stockOpen > 300 ? "Optimal" : stockOpen > 150 ? "Adequate" : "Low",
      consumptionPattern: consumptionPattern,
      consumptionTrend: Math.random() > 0.5 ? "up" : "down",
      trendPercentage: Math.floor(Math.random() * 20) + 5
    };
  });

  return {
    summaries: dummySummaries,
    labs: labs,
    isDummyData: true,
    totalLabs: dummySummaries.length,
    totalStates: Array.from(new Set(dummySummaries.map(s => s.state))).length,
    consumptionSummary: {
      high: dummySummaries.filter(s => s.consumptionPattern === "High").length,
      medium: dummySummaries.filter(s => s.consumptionPattern === "Medium").length,
      low: dummySummaries.filter(s => s.consumptionPattern === "Low").length
    }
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

const HomeIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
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
            <span className="text-xl font-bold text-white">IVD Server</span>
          </Link>
          <div className="flex gap-6 items-center">
            <Link 
              to="/summary-stock" 
              className="text-sm font-medium bg-gradient-to-r from-cyan-600 to-blue-600 text-white px-4 py-2 rounded-xl shadow-lg border border-cyan-500/30"
            >
              Summary Stock at Lab
            </Link>
            <Link 
              to="/stock-items" 
              className="text-sm font-medium text-slate-300 hover:text-white transition-colors duration-200 hover:bg-slate-700 px-4 py-2 rounded-xl"
            >
              Stock Items
            </Link>
            <Link 
              to="/reports" 
              className="text-sm font-medium text-slate-300 hover:text-white transition-colors duration-200 hover:bg-slate-700 px-4 py-2 rounded-xl"
            >
              Reports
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
  const [selectedLab, setSelectedLab] = useState<string>("all");
  const [selectedState, setSelectedState] = useState<string>("all");
  const [consumptionData, setConsumptionData] = useState<any>(null);
  
  // API ENDPOINTS:
  // 1. GET /api/labs/summary - Get all lab summaries
  // 2. GET /api/labs/{id} - Get specific lab details
  // 3. GET /api/labs/states - Get all states
  // 4. POST /api/labs/update - Update lab stock
  // 5. GET /api/consumption/pattern - Get consumption patterns
  // 6. GET /api/consumption/statewise - Get statewise consumption
  // 7. GET /api/consumption/labwise - Get labwise consumption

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
    fetchConsumptionData();
  }, []);

  // API: Fetch all lab summaries
  async function fetchAllSummaries() {
    setIsLoading(true);
    setError("");
    setUsingDummyData(false);
    
    try {
      // API CALL: GET /api/labs/summary
      const res = await api.get("/labs/summary");
      setSummaryList(res.data || []);
      
      // Also fetch consumption data if not already fetched
      if (!consumptionData) {
        fetchConsumptionData();
      }
    } catch (err) {
      console.error("API failed, using dummy data:", err);
      const dummyData = generateDummyData();
      setSummaryList(dummyData.summaries);
      setConsumptionData({
        pattern: dummyData.consumptionSummary,
        statewise: dummyData.totalStates,
        labwise: dummyData.totalLabs
      });
      setUsingDummyData(true);
      setError("Connected to demo mode. Using sample data for demonstration.");
    } finally {
      setIsLoading(false);
    }
  }

  // API: Fetch consumption data
  async function fetchConsumptionData() {
    try {
      if (usingDummyData) return;
      
      // API CALL: GET /api/consumption/pattern
      const patternRes = await api.get("/consumption/pattern");
      
      // API CALL: GET /api/consumption/statewise
      const statewiseRes = await api.get("/consumption/statewise");
      
      // API CALL: GET /api/consumption/labwise
      const labwiseRes = await api.get("/consumption/labwise");
      
      setConsumptionData({
        pattern: patternRes.data,
        statewise: statewiseRes.data,
        labwise: labwiseRes.data
      });
    } catch (err) {
      console.error("Failed to fetch consumption data:", err);
    }
  }

  // Force dummy data for demonstration
  const useDemoData = () => {
    setIsLoading(true);
    setTimeout(() => {
      const dummyData = generateDummyData();
      setSummaryList(dummyData.summaries);
      setConsumptionData({
        pattern: dummyData.consumptionSummary,
        statewise: dummyData.totalStates,
        labwise: dummyData.totalLabs
      });
      setUsingDummyData(true);
      setError("Now viewing demo data for demonstration purposes.");
      setIsLoading(false);
    }, 1000);
  };

  // Get unique states for filter
  const uniqueStates = Array.from(new Set(summaryList.map(item => item.state)));

  // Filter data based on selections
  const filteredData = summaryList.filter(item => {
    const labMatch = selectedLab === "all" || item.labId === parseInt(selectedLab);
    const stateMatch = selectedState === "all" || item.state === selectedState;
    return labMatch && stateMatch;
  });

  // Calculate totals
  const totals = filteredData.reduce(
    (acc, s) => {
      acc.stockOpen += s?.stockOpen || 0;
      acc.stockPack += s?.stockPack || 0;
      acc.average += s?.average || 0;
      acc.negatives += s?.negatives || 0;
      return acc;
    },
    { stockOpen: 0, stockPack: 0, average: 0, negatives: 0 }
  );

  // Prepare chart data
  const chartData = filteredData.map((s, index) => ({
    name: s.labCode,
    stock: s.stockOpen || 0,
    color: CHART_COLORS[index % CHART_COLORS.length]
  }));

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
              <span className="font-medium">Add Stock Record</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Title */}
      <div className="text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
          Summary Stock at Lab
        </h1>
        <p className="text-slate-400 text-xl md:text-2xl max-w-3xl mx-auto leading-relaxed">
          Comprehensive overview across all diagnostic laboratories
          {usingDummyData && " • Demo Mode"}
        </p>
      </div>

      {/* Filters Section - Glass Morphism Design */}
      <div className="bg-slate-800 bg-opacity-50 p-8 rounded-2xl shadow-2xl border border-slate-700 backdrop-blur-sm">
        <h3 className="text-xl font-semibold text-white mb-6">Filter Data</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">
              Lab Name
            </label>
            <select 
              value={selectedLab}
              onChange={(e) => setSelectedLab(e.target.value)}
              className="w-full p-4 bg-slate-700 border border-slate-600 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-200 text-white placeholder-slate-400 backdrop-blur-sm"
            >
              <option value="all" className="text-slate-400">All Labs</option>
              {summaryList.map((lab) => (
                <option key={lab.labId} value={lab.labId}>
                  {lab.labName} ({lab.labCode})
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">
              Select State
            </label>
            <select 
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full p-4 bg-slate-700 border border-slate-600 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-200 text-white placeholder-slate-400 backdrop-blur-sm"
            >
              <option value="all" className="text-slate-400">All States</option>
              {uniqueStates.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">
              Consumption Pattern
            </label>
            <select className="w-full p-4 bg-slate-700 border border-slate-600 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-200 text-white placeholder-slate-400 backdrop-blur-sm">
              <option className="text-slate-400">All Patterns</option>
              <option>High Consumption</option>
              <option>Medium Consumption</option>
              <option>Low Consumption</option>
            </select>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-slate-800 bg-opacity-50 p-8 rounded-2xl shadow-2xl border border-slate-700 transition-all duration-300 hover:shadow-xl backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-slate-400 uppercase tracking-wide flex items-center space-x-2">
                <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                <span>Consumption Pattern</span>
              </div>
              <div className="text-4xl font-bold text-white mt-2">
                {consumptionData?.pattern?.high ? "High" : "Mixed"}
              </div>
              <div className="text-sm text-slate-400 mt-1">
                {consumptionData?.pattern?.high || 0} High • {consumptionData?.pattern?.medium || 0} Medium • {consumptionData?.pattern?.low || 0} Low
              </div>
            </div>
            <div className="w-16 h-16 bg-purple-500 bg-opacity-20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
              <div className="w-8 h-8 bg-purple-500 rounded-full shadow-lg shadow-purple-500/30"></div>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 bg-opacity-50 p-8 rounded-2xl shadow-2xl border border-slate-700 transition-all duration-300 hover:shadow-xl backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-slate-400 uppercase tracking-wide flex items-center space-x-2">
                <div className="w-3 h-3 bg-cyan-500 rounded-full"></div>
                <span>Consumption Statewise</span>
              </div>
              <div className="text-4xl font-bold text-cyan-400 mt-2">
                {consumptionData?.statewise || uniqueStates.length}
              </div>
              <div className="text-sm text-slate-400 mt-1">States active across India</div>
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
                <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                <span>Consumption Labwise</span>
              </div>
              <div className="text-4xl font-bold text-emerald-400 mt-2">
                {consumptionData?.labwise || summaryList.length}
              </div>
              <div className="text-sm text-slate-400 mt-1">Total active laboratories</div>
            </div>
            <div className="w-16 h-16 bg-emerald-500 bg-opacity-20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
              <div className="w-8 h-8 bg-emerald-500 rounded-full shadow-lg shadow-emerald-500/30"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-slate-800 bg-opacity-50 p-8 rounded-2xl shadow-2xl border border-slate-700 backdrop-blur-sm">
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-2xl font-semibold text-white">Stock Summary</h3>
          <div className="text-slate-400">
            {filteredData.length} lab{filteredData.length !== 1 ? 's' : ''} showing
            {usingDummyData && " • Demo Data"}
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-16">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-cyan-500"></div>
          </div>
        ) : error && !usingDummyData ? (
          <div className="text-center py-16">
            <div className="text-xl mb-6 text-red-400">{error}</div>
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
            <div style={{ height: 300 }} className="bg-slate-900 bg-opacity-50 rounded-2xl p-6 border border-slate-700">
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
                    label={{ value: 'mm tests', angle: -90, position: 'insideLeft', fill: '#94a3b8' }}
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
                    formatter={(value) => [`${value} mm tests`, 'Stock in Open']}
                  />
                  <Bar dataKey="stock" name="Stock in Open" radius={[8, 8, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Stock Table */}
            <div className="overflow-x-auto rounded-2xl border border-slate-700">
              <table className="w-full">
                <thead className="bg-slate-900 bg-opacity-70">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300 uppercase tracking-wider border-b border-slate-700">
                      Lab Name
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300 uppercase tracking-wider border-b border-slate-700">
                      State
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300 uppercase tracking-wider border-b border-slate-700">
                      Stock in Open (mm tests)
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300 uppercase tracking-wider border-b border-slate-700">
                      Stock Pack (n packs)
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300 uppercase tracking-wider border-b border-slate-700">
                      Average
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300 uppercase tracking-wider border-b border-slate-700">
                      No. of negatives
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300 uppercase tracking-wider border-b border-slate-700">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {filteredData.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                        No data available
                      </td>
                    </tr>
                  ) : (
                    <>
                      {filteredData.map((lab, index) => (
                        <tr key={lab.labId} className="hover:bg-slate-700/30 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-lg flex items-center justify-center border border-cyan-500/30">
                                <span className="text-sm font-medium text-cyan-300">{lab.labCode}</span>
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-white">{lab.labName}</div>
                                <div className="text-sm text-slate-400">{lab.consumptionPattern} consumption</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-3 py-1.5 text-xs font-medium bg-slate-700 text-slate-300 rounded-lg">
                              {lab.state}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-lg font-bold text-white">{lab.stockOpen.toLocaleString()}</div>
                            <div className="text-sm text-slate-400">mm tests</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-lg font-bold text-white">{lab.stockPack.toLocaleString()}</div>
                            <div className="text-sm text-slate-400">packs</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-lg font-bold text-white">{lab.average.toLocaleString()}</div>
                            <div className="text-sm text-slate-400">avg/day</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-lg font-bold text-white">{lab.negatives.toLocaleString()}</div>
                            <div className="text-sm text-slate-400">tests</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium ${
                              lab.status === 'Optimal' 
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                                : lab.status === 'Adequate' 
                                ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30' 
                                : 'bg-red-500/20 text-red-300 border border-red-500/30'
                            }`}>
                              {lab.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                      
                      {/* Totals Row */}
                      <tr className="bg-slate-900/50 font-semibold border-t border-slate-700">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">Total</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">-</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-lg font-bold text-cyan-300">{totals.stockOpen.toLocaleString()}</div>
                          <div className="text-sm text-slate-400">mm tests</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-lg font-bold text-cyan-300">{totals.stockPack.toLocaleString()}</div>
                          <div className="text-sm text-slate-400">packs</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-lg font-bold text-cyan-300">{totals.average.toLocaleString()}</div>
                          <div className="text-sm text-slate-400">avg/day</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-lg font-bold text-cyan-300">{totals.negatives.toLocaleString()}</div>
                          <div className="text-sm text-slate-400">tests</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                          {filteredData.length} Labs
                        </td>
                      </tr>
                    </>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { label: 'Active Labs', value: summaryList.length.toString(), color: 'text-cyan-400' },
          { label: 'States Covered', value: uniqueStates.length.toString(), color: 'text-emerald-400' },
          { label: 'Data Mode', value: usingDummyData ? 'Demo' : 'Live', color: usingDummyData ? 'text-amber-400' : 'text-green-400' },
          { label: 'Last Updated', value: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), color: 'text-purple-400' }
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
  const [labs, setLabs] = useState<any[]>([]);
  const [selectedLab, setSelectedLab] = useState("");
  const [stockOpen, setStockOpen] = useState<number | "">("");
  const [stockPack, setStockPack] = useState<number | "">("");
  const [average, setAverage] = useState<number | "">("");
  const [negatives, setNegatives] = useState<number | "">("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchLabs();
  }, []);

  // API: Fetch labs
  async function fetchLabs() {
    setIsLoading(true);
    try {
      if (usingDummyData) {
        // Use dummy data
        const dummyData = generateDummyData();
        setLabs(dummyData.labs);
      } else {
        // API CALL: GET /api/labs
        const res = await api.get("/labs");
        setLabs(res.data || []);
      }
    } catch (err) {
      console.error(err);
      // Fallback to dummy data
      const dummyData = generateDummyData();
      setLabs(dummyData.labs);
      setError("Using demo data for form");
    } finally {
      setIsLoading(false);
    }
  }

  // API: Submit stock update
  async function handleSubmit() {
    setError("");
    if (!selectedLab) return setError("Please select a lab");
    if (!stockOpen || Number(stockOpen) < 0) return setError("Please enter valid stock open value");
    if (!stockPack || Number(stockPack) < 0) return setError("Please enter valid stock pack value");

    setIsSubmitting(true);
    try {
      if (usingDummyData) {
        // Simulate API call for demo
        await new Promise(resolve => setTimeout(resolve, 1500));
        setError("Demo mode: Stock record added successfully!");
        setTimeout(() => {
          onSuccess();
        }, 1000);
      } else {
        // API CALL: POST /api/labs/update-stock
        const payload = {
          lab_id: Number(selectedLab),
          stock_open: Number(stockOpen),
          stock_pack: Number(stockPack),
          average: average ? Number(average) : null,
          negatives: negatives ? Number(negatives) : null,
          updated_at: new Date().toISOString()
        };
        await api.post("/labs/update-stock", payload);
        onSuccess();
      }
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.detail || "Failed to update stock. Please try again.");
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
            <h4 className="text-2xl font-semibold text-white">Add Stock Record</h4>
            <p className="text-slate-400 text-sm mt-2">
              {usingDummyData ? "Demo Mode: Simulated update" : "Update stock information for laboratory"}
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
                    <span>Demo Mode: This is a simulated update</span>
                  </div>
                </div>
              )}

              {/* Lab Selection */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">
                  Select Lab <span className="text-red-400">*</span>
                </label>
                <select 
                  value={selectedLab} 
                  onChange={(e) => setSelectedLab(e.target.value)} 
                  className="w-full p-4 bg-slate-700 border border-slate-600 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-200 text-white placeholder-slate-400"
                >
                  <option value="" className="text-slate-400">-- Select laboratory --</option>
                  {labs.map((lab) => (
                    <option key={lab.id} value={lab.id} className="text-white">
                      {lab.name} ({lab.code})
                    </option>
                  ))}
                </select>
              </div>

              {/* Stock Open Input */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">
                  Stock in Open (mm tests) <span className="text-red-400">*</span>
                </label>
                <input 
                  type="number" 
                  value={stockOpen as any} 
                  onChange={(e) => setStockOpen(Number(e.target.value))} 
                  className="w-full p-4 bg-slate-700 border border-slate-600 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-200 text-white placeholder-slate-400"
                  placeholder="Enter stock in open"
                  min="0"
                />
              </div>

              {/* Stock Pack Input */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">
                  Stock Pack (n packs) <span className="text-red-400">*</span>
                </label>
                <input 
                  type="number" 
                  value={stockPack as any} 
                  onChange={(e) => setStockPack(Number(e.target.value))} 
                  className="w-full p-4 bg-slate-700 border border-slate-600 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-200 text-white placeholder-slate-400"
                  placeholder="Enter stock pack"
                  min="0"
                />
              </div>

              {/* Average Input */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">
                  Average
                </label>
                <input 
                  type="number" 
                  value={average as any} 
                  onChange={(e) => setAverage(Number(e.target.value))} 
                  className="w-full p-4 bg-slate-700 border border-slate-600 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-200 text-white placeholder-slate-400"
                  placeholder="Enter average"
                  min="0"
                />
              </div>

              {/* Negatives Input */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">
                  No. of negatives
                </label>
                <input 
                  type="number" 
                  value={negatives as any} 
                  onChange={(e) => setNegatives(Number(e.target.value))} 
                  className="w-full p-4 bg-slate-700 border border-slate-600 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-200 text-white placeholder-slate-400"
                  placeholder="Enter number of negatives"
                  min="0"
                />
              </div>

              {error && (
                <div className={`p-4 rounded-xl ${
                  error.includes('successfully') 
                    ? 'bg-green-500 bg-opacity-20 border border-green-500 border-opacity-30' 
                    : 'bg-red-500 bg-opacity-20 border border-red-500 border-opacity-30'
                }`}>
                  <div className={`text-sm ${
                    error.includes('successfully') ? 'text-green-400' : 'text-red-400'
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
                  {usingDummyData ? 'Simulating...' : 'Updating...'}
                </span>
              </>
            ) : (
              <span className="font-medium">
                {usingDummyData ? 'Simulate Update' : 'Update Stock'}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}