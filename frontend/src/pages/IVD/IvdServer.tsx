import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface MenuItem {
  id: string;
  title: string;
  description: string;
  icon: React.ReactElement;
  color: string;
  path: string;
  badge?: string;
  disabled?: boolean;
}

const IvdServer: React.FC = () => {
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>('');
  const [currentTime, setCurrentTime] = useState<string>('');
  const [isHovered, setIsHovered] = useState<string | null>(null);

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
        setUserName(user.name || user.username || 'User');
      } catch {
        setUserName('User');
      }
    }
  }, []);

  const menuItems: MenuItem[] = [
    {
      id: 'distributor-registration',
      title: 'Distributor Registration',
      description: 'Manage distributor accounts and registrations',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
        </svg>
      ),
      color: 'blue',
      path: '/DisReg',
      badge: 'New'
    },
    {
      id: 'lab-registration',
      title: 'Lab Registration',
      description: 'Pre-register new labs & generate Machine IDs',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
      color: 'indigo',
      path: '/PreRegLab', // Make sure this matches your Route in App.js
      badge: 'Admin'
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
      color: 'emerald',
      path: '/labdash'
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
      color: 'violet',
      path: '/Labdata'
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
      color: 'amber',
      path: '/Labdata'
    },
    // {
    //   id: 'qr-generator',
    //   title: 'QR Code Generator',
    //   description: 'Generate QR codes for stock management',
    //   icon: (
    //     <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    //       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
    //     </svg>
    //   ),
    //   color: 'indigo',
    //   path: '/'
    // },
    {
      id: 'communication',
      title: 'Communication',
      description: 'System communication and messaging',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
      ),
      color: 'rose',
      path: '/communication',
      disabled: true
    }
  ];

  const handleMenuClick = async (menuItem: MenuItem) => {
    if (menuItem.disabled) return;
    
    setActiveMenu(menuItem.id);
    setIsLoading(menuItem.id);
    
    // Simulate API call or processing
    await new Promise(resolve => setTimeout(resolve, 800));
    
    setIsLoading(null);
    navigate(menuItem.path);
  };

  const getColorClasses = (color: string, isActive: boolean, isHovered: boolean) => {
    const colorMap: { [key: string]: { 
      gradient: string;
      hover: string;
      active: string;
      ring: string;
    } } = {
      blue: {
        gradient: "from-blue-500 to-cyan-500",
        hover: "hover:from-blue-600 hover:to-cyan-600",
        active: "from-blue-600 to-cyan-600 shadow-xl",
        ring: "focus:ring-blue-400"
      },
      emerald: {
        gradient: "from-emerald-500 to-green-500",
        hover: "hover:from-emerald-600 hover:to-green-600",
        active: "from-emerald-600 to-green-600 shadow-xl",
        ring: "focus:ring-emerald-400"
      },
      violet: {
        gradient: "from-violet-500 to-purple-500",
        hover: "hover:from-violet-600 hover:to-purple-600",
        active: "from-violet-600 to-purple-600 shadow-xl",
        ring: "focus:ring-violet-400"
      },
      amber: {
        gradient: "from-amber-500 to-orange-500",
        hover: "hover:from-amber-600 hover:to-orange-600",
        active: "from-amber-600 to-orange-600 shadow-xl",
        ring: "focus:ring-amber-400"
      },
      indigo: {
        gradient: "from-indigo-500 to-blue-500",
        hover: "hover:from-indigo-600 hover:to-blue-600",
        active: "from-indigo-600 to-blue-600 shadow-xl",
        ring: "focus:ring-indigo-400"
      },
      rose: {
        gradient: "from-rose-500 to-pink-500",
        hover: "hover:from-rose-600 hover:to-pink-600",
        active: "from-rose-600 to-pink-600 shadow-xl",
        ring: "focus:ring-rose-400"
      }
    };

    const colors = colorMap[color] || colorMap.blue;
    const baseClasses = "relative p-8 rounded-3xl transition-all duration-500 transform border-0 focus:outline-none focus:ring-4 focus:ring-opacity-30 backdrop-blur-sm";
    
    if (menuItems.find(item => item.id === activeMenu)?.disabled) {
      return `${baseClasses} bg-slate-700 text-slate-400 cursor-not-allowed opacity-60`;
    }

    if (isActive) {
      return `${baseClasses} bg-gradient-to-br ${colors.active} ${colors.ring} scale-105 text-white`;
    }

    return `${baseClasses} bg-gradient-to-br ${colors.gradient} ${colors.hover} ${colors.ring} hover:scale-105 text-white shadow-lg`;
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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-12 gap-6">
          <div className="flex items-center gap-6">
            <button
              onClick={handleBackToDashboard}
              className="flex items-center text-slate-300 hover:text-white transition duration-300 font-medium bg-slate-800 bg-opacity-50 px-6 py-3 rounded-2xl shadow-lg hover:bg-slate-700 hover:shadow-xl backdrop-blur-sm border border-slate-700"
            >
              <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Dashboard
            </button>
            
            {/* User Info */}
            <div className="bg-slate-800 bg-opacity-50 rounded-2xl px-6 py-3 shadow-lg backdrop-blur-sm border border-slate-700">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm shadow-lg">
                  {userName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium text-white">Welcome, {userName}</p>
                  <p className="text-xs text-slate-400">{currentTime}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* System Status */}
            <div className="bg-slate-800 bg-opacity-50 rounded-2xl px-6 py-3 shadow-lg backdrop-blur-sm border border-slate-700">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-lg shadow-green-500/50"></div>
                  <span className="text-sm font-medium text-white">All Systems Operational</span>
                </div>
                <div className="w-px h-6 bg-slate-600"></div>
                <div className="text-xs text-slate-400 font-mono">v2.1.0</div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="bg-gradient-to-br from-red-500 to-rose-600 text-white px-6 py-3 rounded-2xl hover:from-red-600 hover:to-rose-700 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2 focus:ring-offset-slate-900 transition duration-300 font-medium shadow-lg hover:shadow-xl"
            >
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Logout
              </div>
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
            IVD Server
          </h1>
          <p className="text-slate-400 text-xl md:text-2xl max-w-3xl mx-auto leading-relaxed">
            Comprehensive In-Vitro Diagnostic Server Management System
          </p>
          <div className="mt-6 flex justify-center gap-4 text-sm text-slate-500">
            <span className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              Secure Connection
            </span>
            <span>•</span>
            <span className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              Real-time Monitoring
            </span>
            <span>•</span>
            <span className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
              Enterprise Grade
            </span>
          </div>
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {menuItems.map((item) => {
            const isActive = activeMenu === item.id;
            const isItemHovered = isHovered === item.id;
            const isItemLoading = isLoading === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => handleMenuClick(item)}
                disabled={isLoading !== null || item.disabled}
                onMouseEnter={() => setIsHovered(item.id)}
                onMouseLeave={() => setIsHovered(null)}
                className={getColorClasses(item.color, isActive, isItemHovered)}
              >
                {/* Badge */}
                {item.badge && (
                  <div className="absolute -top-2 -right-2 z-10">
                    <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs px-3 py-1 rounded-full font-semibold shadow-lg animate-pulse">
                      {item.badge}
                    </span>
                  </div>
                )}

                <div className="flex flex-col items-center text-center h-full relative z-0">
                  {/* Background Pattern */}
                  <div className="absolute inset-0 rounded-3xl bg-black bg-opacity-10 z-0"></div>
                  
                  {/* Icon Container */}
                  <div className={`w-16 h-16 mb-5 rounded-2xl flex items-center justify-center bg-white bg-opacity-10 backdrop-blur-sm border border-white border-opacity-20 transition-all duration-500 ${
                    isActive ? 'scale-110 rotate-12' : 'hover:scale-110 hover:rotate-12'
                  }`}>
                    {isItemLoading ? (
                      <svg className="animate-spin h-7 w-7 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    ) : (
                      item.icon
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 flex flex-col justify-center">
                    <h3 className="text-2xl font-bold mb-3 tracking-tight">{item.title}</h3>
                    <p className="text-white text-opacity-80 leading-relaxed text-sm">
                      {item.description}
                    </p>
                  </div>

                  {/* Status Indicator */}
                  <div className="mt-4 w-full">
                    {isActive && !isItemLoading && (
                      <div className="flex items-center justify-center text-sm font-medium text-white text-opacity-90">
                        <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></div>
                        Active Session
                      </div>
                    )}
                    {item.disabled && (
                      <div className="flex items-center justify-center text-sm text-slate-400">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                        Coming Soon
                      </div>
                    )}
                  </div>
                </div>

                {/* Shine Effect */}
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-transparent via-white via-10% to-transparent opacity-0 hover:opacity-5 transition-opacity duration-500 pointer-events-none"></div>
              </button>
            );
          })}
        </div>

        {/* Status Panel */}
        <div className="mt-16 max-w-4xl mx-auto">
          <div className="bg-slate-800 bg-opacity-50 rounded-3xl p-8 shadow-2xl backdrop-blur-sm border border-slate-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-4 h-4 rounded-full ${
                  isLoading ? 'bg-amber-500 animate-pulse shadow-lg shadow-amber-500/50' : 'bg-green-500 shadow-lg shadow-green-500/50'
                }`}></div>
                <div>
                  <h3 className="text-white font-semibold text-lg">
                    {isLoading 
                      ? `Initializing ${menuItems.find(b => b.id === activeMenu)?.title}...` 
                      : activeMenu 
                        ? `${menuItems.find(b => b.id === activeMenu)?.title} System Ready`
                        : 'System Status'
                    }
                  </h3>
                  <p className="text-slate-400 text-sm">
                    {isLoading 
                      ? 'Please wait while we configure the system components...' 
                      : activeMenu
                        ? 'All systems are operational and ready for commands'
                        : 'Select a module to begin'
                    }
                  </p>
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-2xl font-bold text-white font-mono">{currentTime}</div>
                <div className="text-slate-400 text-sm">Local Time</div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
          {[
            { label: 'Active Modules', value: menuItems.filter(item => !item.disabled).length.toString(), color: 'text-cyan-400' },
            { label: 'System Uptime', value: '99.9%', color: 'text-emerald-400' },
            { label: 'New Features', value: menuItems.filter(item => item.badge).length.toString(), color: 'text-amber-400' },
            { label: 'Security Level', value: 'MAX', color: 'text-green-400' }
          ].map((stat, index) => (
            <div key={index} className="bg-slate-800 bg-opacity-50 rounded-2xl p-6 text-center backdrop-blur-sm border border-slate-700">
              <div className={`text-3xl font-bold ${stat.color} mb-2`}>{stat.value}</div>
              <div className="text-slate-400 text-sm">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center bg-slate-800 bg-opacity-50 rounded-2xl px-8 py-4 shadow-lg backdrop-blur-sm border border-slate-700">
            <div className="w-3 h-3 bg-green-500 rounded-full mr-4 animate-pulse shadow-lg shadow-green-500/50"></div>
            <span className="text-sm font-medium text-white">
              IVD Server v2.1 - All systems operational • {new Date().toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IvdServer;