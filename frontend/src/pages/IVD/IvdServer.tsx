import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const IvdServer: React.FC = () => {
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<string | null>(null);

  const menuItems = [
    {
      id: 'distributor-registration',
      title: 'Distributor Registration',
      description: 'Manage distributor accounts and registrations',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
        </svg>
      ),
      color: 'blue'
    },
    {
      id: 'lab-data',
      title: 'Lab Data',
      description: 'View and manage laboratory test data',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      color: 'green'
    },
    {
      id: 'reagent-sales',
      title: 'Reagent Sales',
      description: 'Track reagent sales and inventory',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
      ),
      color: 'purple'
    },
    {
      id: 'distributor-summary',
      title: 'Distributor Summary',
      description: 'Overview of distributor performance',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      color: 'orange'
    },
    {
      id: 'communication',
      title: 'Communication',
      description: 'System communication and messaging',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
      ),
      color: 'red'
    }
  ];

  const handleMenuClick = async (menuId: string) => {
    setActiveMenu(menuId);
    setIsLoading(menuId);
    
    // Simulate API call or processing
    await new Promise(resolve => setTimeout(resolve, 800));
    
    setIsLoading(null);
    
    // Add your actual menu functionality here
    console.log(`Menu clicked: ${menuId}`);
    
    switch (menuId) {
      case 'distributor-registration':
        // Navigate to distributor registration page
        navigate('/DisReg');
        break;
      case 'lab-data':
        // Navigate to lab data page
        // navigate('/lab-data');
        break;
      case 'reagent-sales':
        // Navigate to reagent sales page
        // navigate('/reagent-sales');
        break;
      case 'distributor-summary':
        // Navigate to distributor summary page
        // navigate('/distributor-summary');
        break;
      case 'communication':
        // Navigate to communication page
        // navigate('/communication');
        break;
      default:
        break;
    }
  };

  const getColorClasses = (color: string, isActive: boolean) => {
    const baseClasses = "transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-opacity-50";
    
    const colorMap: { [key: string]: { normal: string; active: string; ring: string } } = {
      blue: {
        normal: "bg-white text-gray-800 hover:bg-blue-50 ring-blue-200",
        active: "bg-blue-600 text-white ring-blue-300",
        ring: "ring-blue-300"
      },
      green: {
        normal: "bg-white text-gray-800 hover:bg-green-50 ring-green-200",
        active: "bg-green-600 text-white ring-green-300",
        ring: "ring-green-300"
      },
      purple: {
        normal: "bg-white text-gray-800 hover:bg-purple-50 ring-purple-200",
        active: "bg-purple-600 text-white ring-purple-300",
        ring: "ring-purple-300"
      },
      orange: {
        normal: "bg-white text-gray-800 hover:bg-orange-50 ring-orange-200",
        active: "bg-orange-600 text-white ring-orange-300",
        ring: "ring-orange-300"
      },
      red: {
        normal: "bg-white text-gray-800 hover:bg-red-50 ring-red-200",
        active: "bg-red-600 text-white ring-red-300",
        ring: "ring-red-300"
      }
    };

    const colors = colorMap[color] || colorMap.blue;
    
    return `${baseClasses} ${isActive ? colors.active : colors.normal} ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`;
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <button
            onClick={handleBackToDashboard}
            className="flex items-center text-blue-600 hover:text-blue-800 transition duration-200 font-medium"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Dashboard
          </button>
          
          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition duration-200 font-medium"
          >
            Logout
          </button>
        </div>

        {/* Main Content */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">IVD Server</h1>
          <p className="text-gray-600 text-lg">In-Vitro Diagnostic Server Management System</p>
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleMenuClick(item.id)}
              disabled={isLoading !== null}
              className={`p-6 rounded-xl shadow-lg border ${getColorClasses(item.color, activeMenu === item.id)}`}
            >
              <div className="flex flex-col items-center text-center">
                {/* Icon Container */}
                <div className={`w-14 h-14 mb-4 rounded-full flex items-center justify-center ${
                  activeMenu === item.id 
                    ? 'bg-white bg-opacity-20' 
                    : `bg-${item.color}-100 text-${item.color}-600`
                }`}>
                  {isLoading === item.id ? (
                    <svg className="animate-spin h-6 w-6" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    item.icon
                  )}
                </div>

                {/* Title */}
                <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                
                {/* Description */}
                <p className={`text-sm ${
                  activeMenu === item.id ? 'text-white text-opacity-90' : 'text-gray-500'
                }`}>
                  {item.description}
                </p>

                {/* Active Indicator */}
                {activeMenu === item.id && !isLoading && (
                  <div className="mt-3 flex items-center text-sm">
                    <div className="w-2 h-2 bg-white rounded-full mr-2"></div>
                    Active
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Status Message */}
        {activeMenu && (
          <div className="mt-8 p-4 bg-white rounded-lg shadow-md max-w-md mx-auto border">
            <div className="flex items-center justify-center">
              <div className={`w-3 h-3 rounded-full mr-3 ${
                isLoading ? 'bg-yellow-400 animate-pulse' : 'bg-green-500'
              }`}></div>
              <span className="text-gray-700 font-medium">
                {isLoading 
                  ? `Loading ${menuItems.find(item => item.id === activeMenu)?.title}...` 
                  : `${menuItems.find(item => item.id === activeMenu)?.title} is ready!`
                }
              </span>
            </div>
          </div>
        )}

        {/* Footer Info */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center bg-white rounded-lg px-4 py-2 shadow-sm border">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
            <span className="text-sm text-gray-600">IVD Server System - All systems operational</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IvdServer;