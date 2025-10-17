import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ControlPanel: React.FC = () => {
  const navigate = useNavigate();
  const [activeButton, setActiveButton] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<string | null>(null);

  const handleButtonClick = async (buttonName: string) => {
    setActiveButton(buttonName);
    setIsLoading(buttonName);
    
    // Simulate API call or action
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setIsLoading(null);
    
    // Add your actual button functionality here
    switch (buttonName) {
      case 'XYZ1':
        console.log('XYZ1 button clicked');
        // Add XYZ1 functionality
        break;
      case 'XYZ2':
        console.log('XYZ2 button clicked');
        // Add XYZ2 functionality
        break;
      case 'Server':
        console.log('Server button clicked');
        navigate("/server")
        break;
      default:
        break;
    }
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
      {/* Header */}
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <button
            onClick={handleBackToDashboard}
            className="flex items-center text-blue-600 hover:text-blue-800 transition duration-200"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Dashboard
          </button>
          
          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition duration-200 text-sm font-medium"
          >
            Logout
          </button>
        </div>

        {/* Main Content */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Control Panel</h1>
          <p className="text-gray-600 mb-12 text-lg">Select an option below</p>

          {/* Buttons Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-2xl mx-auto">
            {/* XYZ1 Button */}
            <button
              onClick={() => handleButtonClick('XYZ1')}
              disabled={isLoading !== null}
              className={`p-8 rounded-2xl shadow-lg transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-opacity-50 ${
                activeButton === 'XYZ1' 
                  ? 'bg-blue-600 text-white ring-blue-300' 
                  : 'bg-white text-gray-800 hover:bg-blue-50 ring-blue-200'
              } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className="flex flex-col items-center justify-center">
                {isLoading === 'XYZ1' ? (
                  <svg className="animate-spin h-8 w-8 mb-3" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <div className={`w-12 h-12 mb-3 rounded-full flex items-center justify-center ${
                    activeButton === 'XYZ1' ? 'bg-blue-500' : 'bg-blue-100'
                  }`}>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                )}
                <span className="text-xl font-semibold">XYZ1</span>
                <span className={`text-sm mt-2 ${
                  activeButton === 'XYZ1' ? 'text-blue-100' : 'text-gray-500'
                }`}>
                  Control Function 1
                </span>
              </div>
            </button>

            {/* XYZ2 Button */}
            <button
              onClick={() => handleButtonClick('XYZ2')}
              disabled={isLoading !== null}
              className={`p-8 rounded-2xl shadow-lg transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-opacity-50 ${
                activeButton === 'XYZ2' 
                  ? 'bg-green-600 text-white ring-green-300' 
                  : 'bg-white text-gray-800 hover:bg-green-50 ring-green-200'
              } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className="flex flex-col items-center justify-center">
                {isLoading === 'XYZ2' ? (
                  <svg className="animate-spin h-8 w-8 mb-3" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <div className={`w-12 h-12 mb-3 rounded-full flex items-center justify-center ${
                    activeButton === 'XYZ2' ? 'bg-green-500' : 'bg-green-100'
                  }`}>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                )}
                <span className="text-xl font-semibold">XYZ2</span>
                <span className={`text-sm mt-2 ${
                  activeButton === 'XYZ2' ? 'text-green-100' : 'text-gray-500'
                }`}>
                  Control Function 2
                </span>
              </div>
            </button>

            {/* Server Button */}
            <button
              onClick={() => handleButtonClick('Server')}
              disabled={isLoading !== null}
              className={`p-8 rounded-2xl shadow-lg transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-opacity-50 ${
                activeButton === 'Server' 
                  ? 'bg-purple-600 text-white ring-purple-300' 
                  : 'bg-white text-gray-800 hover:bg-purple-50 ring-purple-200'
              } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className="flex flex-col items-center justify-center">
                {isLoading === 'Server' ? (
                  <svg className="animate-spin h-8 w-8 mb-3" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <div className={`w-12 h-12 mb-3 rounded-full flex items-center justify-center ${
                    activeButton === 'Server' ? 'bg-purple-500' : 'bg-purple-100'
                  }`}>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
                    </svg>
                  </div>
                )}
                <span className="text-xl font-semibold">Server</span>
                <span className={`text-sm mt-2 ${
                  activeButton === 'Server' ? 'text-purple-100' : 'text-gray-500'
                }`}>
                  Server Controls
                </span>
              </div>
            </button>
          </div>

          {/* Status Message */}
          {activeButton && (
            <div className="mt-8 p-4 bg-white rounded-lg shadow-md max-w-md mx-auto">
              <div className="flex items-center justify-center">
                <div className={`w-3 h-3 rounded-full mr-3 ${
                  isLoading ? 'bg-yellow-400 animate-pulse' : 'bg-green-500'
                }`}></div>
                <span className="text-gray-700">
                  {isLoading 
                    ? `Processing ${activeButton}...` 
                    : `${activeButton} action completed successfully!`
                  }
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;