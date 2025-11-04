import React, { useState, useEffect } from 'react';

// Types
interface LabStock {
  labName: string;
  stockInOpen: number;
  stockPack: number;
  average: number;
  negatives: number;
}

interface ConsumptionData {
  month: string;
  testsPerDay: number;
  negatives: number;
}

const IvdServerDashboard: React.FC = () => {
  // Form States
  const [selectedState, setSelectedState] = useState<string>('Select State');
  const [selectedYear, setSelectedYear] = useState<string>('Select Year');
  const [selectedLab, setSelectedLab] = useState<string>('Pat cummins');

  // Data States
  const [labStock, setLabStock] = useState<LabStock[]>([
    { labName: 'Pat cummins', stockInOpen: 0, stockPack: 0, average: 0, negatives: 0 }
  ]);
  const [consumptionData, setConsumptionData] = useState<ConsumptionData[]>([]);

  // Available options
  const states = ['Select State', 'Maharashtra', 'Karnataka'];
  const years = ['Select Year', '2024', '2025'];
  const labs = ['Pat cummins'];

  // Initialize consumption data
  useEffect(() => {
    const months = [
      'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
      'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
    ];
    
    const initialData = months.map(month => ({
      month,
      testsPerDay: 0,
      negatives: 0
    }));
    
    setConsumptionData(initialData);
  }, []);

  // API Integration Points - Add your API calls here
  const fetchLabStockData = async () => {
    // Add your API integration here
    console.log('Fetching lab stock data for:', selectedLab);
    
    // Mock data for UI demonstration
    const mockData: LabStock[] = [
      {
        labName: selectedLab,
        stockInOpen: 150,
        stockPack: 25,
        average: 175,
        negatives: 12
      }
    ];
    setLabStock(mockData);
  };

  const fetchConsumptionData = async () => {
    if (selectedState === 'Select State' || selectedYear === 'Select Year') return;

    // Add your API integration here
    console.log('Fetching consumption data for:', selectedState, selectedYear);
    
    // Mock data for UI demonstration
    const mockData: ConsumptionData[] = consumptionData.map(item => ({
      ...item,
      testsPerDay: Math.floor(Math.random() * 100) + 50,
      negatives: Math.floor(Math.random() * 20)
    }));
    
    setConsumptionData(mockData);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">IVD Server</h1>
          <p className="text-gray-600">Comprehensive diagnostic data management</p>
        </div>

        {/* API Integration Space */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-blue-200">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">API Integration</h2>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-yellow-800 text-sm">
              <strong>Integration Point:</strong> Add your API calls in the fetchLabStockData and fetchConsumptionData functions
            </p>
          </div>
        </div>

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Lab Stock */}
          <div className="space-y-8">
            {/* Summary Stock at Lab */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold text-gray-800">Summary Stock at Lab</h2>
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              </div>

              {/* Lab Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Lab Name
                </label>
                <div className="flex gap-4">
                  <select 
                    value={selectedLab}
                    onChange={(e) => setSelectedLab(e.target.value)}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  >
                    {labs.map(lab => (
                      <option key={lab} value={lab}>{lab}</option>
                    ))}
                  </select>
                  <button 
                    onClick={fetchLabStockData}
                    className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 font-medium"
                  >
                    Fetch Data
                  </button>
                </div>
              </div>

              {/* Stock Table */}
              <div className="overflow-hidden rounded-xl border border-gray-200">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                      <th className="px-6 py-4 text-left font-semibold">Stock in Open</th>
                      <th className="px-6 py-4 text-left font-semibold">Stock Pack</th>
                      <th className="px-6 py-4 text-left font-semibold">Average</th>
                      <th className="px-6 py-4 text-left font-semibold">No. of negatives</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {labStock.map((stock, index) => (
                      <tr key={index} className="hover:bg-gray-50 transition-colors duration-150">
                        <td className="px-6 py-4">
                          <span className="font-medium text-gray-900">{stock.stockInOpen}</span>
                          <span className="text-sm text-gray-500 ml-1">tests</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-medium text-gray-900">{stock.stockPack}</span>
                          <span className="text-sm text-gray-500 ml-1">packs</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-medium text-gray-900">{stock.average}</span>
                          <span className="text-sm text-gray-500 ml-1">tests</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-medium text-gray-900">{stock.negatives}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Consumption Pattern Overview */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6">Consumption Overview</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                  <div className="text-blue-600 text-sm font-medium">Statewise</div>
                  <div className="text-2xl font-bold text-gray-800 mt-1">Analysis</div>
                </div>
                <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                  <div className="text-green-600 text-sm font-medium">Labwise</div>
                  <div className="text-2xl font-bold text-gray-800 mt-1">Tracking</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Consumption Pattern */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold text-gray-800">Consumption Pattern</h2>
              <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
            </div>

            {/* Filters */}
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-6 mb-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Filters</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    State
                  </label>
                  <select 
                    value={selectedState}
                    onChange={(e) => setSelectedState(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  >
                    {states.map(state => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Year
                  </label>
                  <select 
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  >
                    {years.map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <button 
                onClick={fetchConsumptionData}
                disabled={selectedState === 'Select State' || selectedYear === 'Select Year'}
                className="w-full mt-4 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Generate Consumption Report
              </button>
            </div>

            {/* Consumption Table */}
            {(selectedState !== 'Select State' && selectedYear !== 'Select Year') && (
              <div>
                <div className="overflow-hidden rounded-xl border border-gray-200">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
                        <th className="px-6 py-4 text-left font-semibold">Month</th>
                        <th className="px-6 py-4 text-left font-semibold">No.test/day</th>
                        <th className="px-6 py-4 text-left font-semibold">No. of negatives</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {consumptionData.map((data, index) => (
                        <tr key={index} className="hover:bg-gray-50 transition-colors duration-150">
                          <td className="px-6 py-4 font-medium text-gray-900">{data.month}</td>
                          <td className="px-6 py-4">
                            <span className="font-medium text-gray-900">{data.testsPerDay}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="font-medium text-gray-900">{data.negatives}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <p className="text-sm text-gray-600 text-center">
                    <strong>Note:</strong> Table displays consumption data based on your state and year selection
                  </p>
                </div>
              </div>
            )}

            {/* Empty State */}
            {(selectedState === 'Select State' || selectedYear === 'Select Year') && (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Select State and Year</h3>
                <p className="text-gray-500">Choose a state and year to view consumption data</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-gray-500 text-sm">
          <p>IVD Server Dashboard • Modern Healthcare Analytics</p>
        </div>
      </div>
    </div>
  );
};

export default IvdServerDashboard;