import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface ControlButton {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  path?: string;
  action?: () => void;
  badge?: string;
}

const ControlPanel: React.FC = () => {
  const navigate = useNavigate();
  const [activeButton, setActiveButton] = useState<string | null>(null);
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
        setUserName(user.name || user.username || 'Operator');
      } catch {
        setUserName('Operator');
      }
    }
  }, []);

  const controlButtons: ControlButton[] = [
    {
      id: 'xyz1',
      title: 'XYZ1',
      description: 'Advanced Control System',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      color: 'blue',
      badge: 'New'
    },
    {
      id: 'xyz2',
      title: 'XYZ2',
      description: 'Process Automation',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
        </svg>
      ),
      color: 'emerald'
    },
    {
      id: 'server',
      title: 'IVD Server',
      description: 'Diagnostic Server Management',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
        </svg>
      ),
      color: 'violet',
      path: '/server'
    },
    {
      id: 'monitoring',
      title: 'Live Monitoring',
      description: 'Real-time System Status',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      color: 'amber'
    },
    {
      id: 'reports',
      title: 'Analytics',
      description: 'Performance Reports & Insights',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      color: 'rose'
    },
    {
      id: 'settings',
      title: 'Settings',
      description: 'System Configuration',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      color: 'slate'
    }
  ];

  const handleButtonClick = async (button: ControlButton) => {
    setActiveButton(button.id);
    setIsLoading(button.id);
    
    // Simulate API call or action
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    setIsLoading(null);
    
    // Handle navigation or action
    if (button.path) {
      navigate(button.path);
    } else if (button.action) {
      button.action();
    } else {
      console.log(`${button.title} button clicked`);
      // Add specific functionality here
    }
  };

  const getColorClasses = (color: string, isActive: boolean, isHovered: boolean) => {
    const colorMap: { [key: string]: { 
      gradient: string;
      hover: string;
      active: string;
      icon: string;
      ring: string;
    } } = {
      blue: {
        gradient: "from-blue-500 to-cyan-500",
        hover: "hover:from-blue-600 hover:to-cyan-600",
        active: "from-blue-600 to-cyan-600 shadow-xl",
        icon: "text-blue-100",
        ring: "focus:ring-blue-400"
      },
      emerald: {
        gradient: "from-emerald-500 to-green-500",
        hover: "hover:from-emerald-600 hover:to-green-600",
        active: "from-emerald-600 to-green-600 shadow-xl",
        icon: "text-emerald-100",
        ring: "focus:ring-emerald-400"
      },
      violet: {
        gradient: "from-violet-500 to-purple-500",
        hover: "hover:from-violet-600 hover:to-purple-600",
        active: "from-violet-600 to-purple-600 shadow-xl",
        icon: "text-violet-100",
        ring: "focus:ring-violet-400"
      },
      amber: {
        gradient: "from-amber-500 to-orange-500",
        hover: "hover:from-amber-600 hover:to-orange-600",
        active: "from-amber-600 to-orange-600 shadow-xl",
        icon: "text-amber-100",
        ring: "focus:ring-amber-400"
      },
      rose: {
        gradient: "from-rose-500 to-pink-500",
        hover: "hover:from-rose-600 hover:to-pink-600",
        active: "from-rose-600 to-pink-600 shadow-xl",
        icon: "text-rose-100",
        ring: "focus:ring-rose-400"
      },
      slate: {
        gradient: "from-slate-500 to-gray-500",
        hover: "hover:from-slate-600 hover:to-gray-600",
        active: "from-slate-600 to-gray-600 shadow-xl",
        icon: "text-slate-100",
        ring: "focus:ring-slate-400"
      }
    };

    const colors = colorMap[color] || colorMap.blue;
    const baseClasses = "relative p-8 rounded-3xl transition-all duration-500 transform border-0 focus:outline-none focus:ring-4 focus:ring-opacity-30 backdrop-blur-sm";
    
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
            Control Panel
          </h1>
          <p className="text-slate-400 text-xl md:text-2xl max-w-3xl mx-auto leading-relaxed">
            Advanced System Management and Control Interface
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

        {/* Control Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {controlButtons.map((button) => {
            const isActive = activeButton === button.id;
            const isItemHovered = isHovered === button.id;
            const isItemLoading = isLoading === button.id;
            
            return (
              <button
                key={button.id}
                onClick={() => handleButtonClick(button)}
                disabled={isLoading !== null}
                onMouseEnter={() => setIsHovered(button.id)}
                onMouseLeave={() => setIsHovered(null)}
                className={getColorClasses(button.color, isActive, isItemHovered)}
              >
                {/* Badge */}
                {button.badge && (
                  <div className="absolute -top-2 -right-2 z-10">
                    <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs px-3 py-1 rounded-full font-semibold shadow-lg animate-pulse">
                      {button.badge}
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
                      button.icon
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 flex flex-col justify-center">
                    <h3 className="text-2xl font-bold mb-3 tracking-tight">{button.title}</h3>
                    <p className="text-white text-opacity-80 leading-relaxed text-sm">
                      {button.description}
                    </p>
                  </div>

                  {/* Active Indicator */}
                  {isActive && !isItemLoading && (
                    <div className="mt-4 flex items-center justify-center text-sm font-medium text-white text-opacity-90">
                      <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></div>
                      Active Session
                    </div>
                  )}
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
                      ? `Initializing ${controlButtons.find(b => b.id === activeButton)?.title}...` 
                      : activeButton 
                        ? `${controlButtons.find(b => b.id === activeButton)?.title} System Ready`
                        : 'System Status'
                    }
                  </h3>
                  <p className="text-slate-400 text-sm">
                    {isLoading 
                      ? 'Please wait while we configure the system components...' 
                      : activeButton
                        ? 'All systems are operational and ready for commands'
                        : 'Select a control module to begin'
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
            { label: 'Active Modules', value: '6', color: 'text-cyan-400' },
            { label: 'System Uptime', value: '99.9%', color: 'text-emerald-400' },
            { label: 'Response Time', value: '≤2ms', color: 'text-green-400' },
            { label: 'Security Level', value: 'MAX', color: 'text-amber-400' }
          ].map((stat, index) => (
            <div key={index} className="bg-slate-800 bg-opacity-50 rounded-2xl p-6 text-center backdrop-blur-sm border border-slate-700">
              <div className={`text-3xl font-bold ${stat.color} mb-2`}>{stat.value}</div>
              <div className="text-slate-400 text-sm">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;