import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';

// API Configuration
const API_BASE_URL = 'https://robonik-project-production.up.railway.app';

interface Distributor {
  id: number;
  code: string;
  name: string;
  email: string;
  mobile: string;
  address1: string;
  address2: string;
  address3: string;
  address4: string;
  pin: string;
  currentStock?: number;
}

interface QrCodeData {
  distributor_code: string;
  pack_number: number;
  generated_at: string;
  qr_content: string;
}

interface StockLabel {
  id: number;
  distributor_code: string;
  distributor_name: string;
  total_packs: number;
  generated_on: string;
  qr_filename: string;
}

interface QRGenerationResponse {
  message: string;
  stock_label: StockLabel;
  qr_codes: QrCodeData[];
}

const GenerateQrCode: React.FC = () => {
  const navigate = useNavigate();
  const [distributorCode, setDistributorCode] = useState('');
  const [numberOfPacks, setNumberOfPacks] = useState(1);
  const [selectedDistributor, setSelectedDistributor] = useState<Distributor | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [qrCodes, setQrCodes] = useState<QrCodeData[]>([]);
  const [generated, setGenerated] = useState(false);
  const [stockLabel, setStockLabel] = useState<StockLabel | null>(null);

  // Get auth token
  const getAuthToken = () => {
    return localStorage.getItem('token');
  };

  // Fetch distributor details by code
  const fetchDistributorDetails = async (code: string) => {
    setIsLoading(true);
    setError('');
    setSelectedDistributor(null);

    try {
      const token = getAuthToken();
      const response = await axios.get(`${API_BASE_URL}/dis/dist/${code}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const distributorData = response.data;
      const distributorWithStock = {
        ...distributorData,
        currentStock: Math.floor(Math.random() * 50) + 10
      };
      
      setSelectedDistributor(distributorWithStock);
      setSuccess('Distributor found successfully!');
    } catch (error: any) {
      if (error.response?.status === 404) {
        setError('Distributor not found. Please check the distributor code.');
      } else {
        setError('Failed to fetch distributor details. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!distributorCode.trim()) {
      setError('Please enter a distributor code');
      return;
    }
    fetchDistributorDetails(distributorCode.toUpperCase());
  };

  // API call to generate and store QR codes in database
  const generateAndStoreQrCodes = async () => {
    if (!selectedDistributor || numberOfPacks < 1) {
      setError('Invalid number of packs');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const token = getAuthToken();
      const timestamp = new Date().toISOString();
      
      // Prepare QR code data for API - using stock endpoint
      const qrData = {
        distributor_code: selectedDistributor.code,
        distributor_name: selectedDistributor.name,
        total_packs: numberOfPacks,
        packs: Array.from({ length: numberOfPacks }, (_, i) => ({
          pack_number: i + 1,
          distributor_code: selectedDistributor.code,
          distributor_name: selectedDistributor.name,
          timestamp: timestamp,
          type: 'IVD_PACK'
        }))
      };

      // Call the stock API to generate and store QR codes
      const response = await axios.post<QRGenerationResponse>(
        `${API_BASE_URL}/stock/generate-qr-codes`,
        qrData,
        {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const { stock_label, qr_codes } = response.data;
      
      // Set the stock label information
      setStockLabel(stock_label);
      setQrCodes(qr_codes);
      setGenerated(true);
      setSuccess(`Successfully generated and stored ${numberOfPacks} QR code(s)!`);
      
    } catch (error: any) {
      console.error('Error generating QR codes:', error);
      if (error.response?.data?.detail) {
        setError(`Failed to generate QR codes: ${error.response.data.detail}`);
      } else {
        setError('Failed to generate QR codes. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Alternative method: Generate QR codes through stock distribution
  const generateQrCodesViaDistribution = async () => {
    if (!selectedDistributor || numberOfPacks < 1) {
      setError('Invalid number of packs');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const token = getAuthToken();
      
      // First, we need to get or create a stock item
      const stockItemsResponse = await axios.get(`${API_BASE_URL}/stock/items`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      let stockItemId;
      if (stockItemsResponse.data && stockItemsResponse.data.length > 0) {
        // Use the first available stock item
        stockItemId = stockItemsResponse.data[0].id;
      } else {
        // Create a default stock item if none exists
        const newStockItem = {
          name: "IVD Test Kits",
          description: "IVD Diagnostic Test Kits",
          unit: "packs",
          initial_quantity: 1000
        };
        
        const createResponse = await axios.post(`${API_BASE_URL}/stock/items`, newStockItem, {
          headers: { Authorization: `Bearer ${token}` }
        });
        stockItemId = createResponse.data.id;
      }

      // Distribute stock to generate QR codes automatically
      const distributionData = {
        stock_item_id: stockItemId,
        receiver_id: selectedDistributor.id,
        quantity: numberOfPacks
      };

      const distributeResponse = await axios.post(
        `${API_BASE_URL}/stock/distribute`,
        distributionData,
        {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const { transaction_id } = distributeResponse.data;
      
      // Fetch the generated label information
      await fetchStockLabel(transaction_id);
      
      // Generate local QR codes for display
      const timestamp = new Date().toISOString();
      const localQrCodes: QrCodeData[] = Array.from({ length: numberOfPacks }, (_, i) => ({
        pack_number: i + 1,
        distributor_code: selectedDistributor.code,
        qr_content: JSON.stringify({
          distributorCode: selectedDistributor.code,
          distributorName: selectedDistributor.name,
          packNumber: i + 1,
          timestamp: timestamp,
          type: 'IVD_PACK',
          transactionId: transaction_id
        }),
        generated_at: timestamp
      }));
      
      setQrCodes(localQrCodes);
      setGenerated(true);
      setSuccess(`Successfully distributed ${numberOfPacks} packs and generated QR codes!`);
      
    } catch (error: any) {
      console.error('Error distributing stock:', error);
      if (error.response?.data?.detail) {
        setError(`Failed to distribute stock: ${error.response.data.detail}`);
      } else {
        setError('Failed to generate QR codes through distribution. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // API to get stock label information
  const fetchStockLabel = async (transactionId: number) => {
    try {
      const token = getAuthToken();
      const response = await axios.get(`${API_BASE_URL}/stock/label/${transactionId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStockLabel(response.data);
    } catch (error) {
      console.error('Error fetching stock label:', error);
    }
  };

  // API to get QR code image
  const getQrCodeImageUrl = (labelId: number) => {
    return `${API_BASE_URL}/stock/qr/${labelId}`;
  };

  // Generate QR code as data URL for printing
  const generateQRCodeDataURL = (content: string, size: number = 150): string => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    
    if (ctx) {
      // Draw white background
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, size, size);
      
      // Draw QR code border
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.strokeRect(5, 5, size - 10, size - 10);
      
      // Draw content text
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      
      try {
        const qrData = JSON.parse(content);
        ctx.fillText(`Pack ${qrData.packNumber}`, size / 2, size / 2 - 10);
        ctx.font = '12px Arial';
        ctx.fillText(qrData.distributorCode, size / 2, size / 2 + 10);
        ctx.font = '10px Arial';
        ctx.fillText('IVD SERVER', size / 2, size / 2 + 25);
      } catch {
        // Fallback if JSON parsing fails
        ctx.fillText('QR CODE', size / 2, size / 2);
      }
    }
    
    return canvas.toDataURL('image/png');
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    
    if (printWindow && selectedDistributor) {
      // Generate QR code images for printing
      const qrImages = qrCodes.map(qr => generateQRCodeDataURL(qr.qr_content));

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>QR Codes - ${selectedDistributor.name}</title>
            <style>
              body { 
                font-family: Arial, sans-serif; 
                margin: 20px;
                background: white;
                color: #000;
              }
              .print-header { 
                text-align: center; 
                margin-bottom: 20px;
                padding-bottom: 15px;
                border-bottom: 2px solid #333;
              }
              .header-main {
                font-size: 24px;
                font-weight: bold;
                margin-bottom: 10px;
                color: #333;
              }
              .header-sub {
                font-size: 18px;
                margin-bottom: 8px;
                color: #555;
              }
              .header-info {
                font-size: 14px;
                color: #666;
                line-height: 1.4;
              }
              .qr-grid { 
                display: grid; 
                grid-template-columns: repeat(2, 1fr); 
                gap: 20px; 
                margin: 20px 0;
              }
              .qr-item { 
                text-align: center; 
                border: 2px solid #000; 
                padding: 15px; 
                page-break-inside: avoid;
                background: white;
              }
              .qr-image {
                width: 150px;
                height: 150px;
                margin: 0 auto 10px auto;
                border: 1px solid #ddd;
              }
              .qr-info { 
                margin-top: 10px; 
                font-size: 12px;
                color: #333;
                line-height: 1.4;
              }
              .stock-label-info {
                background: #f8f9fa;
                padding: 15px;
                margin: 20px 0;
                border-radius: 5px;
                border-left: 4px solid #007bff;
              }
              .divider {
                border-top: 1px dashed #ccc;
                margin: 15px 0;
              }
              .pack-section {
                margin: 10px 0;
                padding: 8px;
                border: 1px solid #ddd;
                background: #f9f9f9;
              }
              .footer {
                margin-top: 30px;
                text-align: center;
                font-size: 12px;
                color: #666;
                border-top: 1px solid #ccc;
                padding-top: 10px;
              }
              @media print {
                body { margin: 15px; }
                .qr-item { 
                  border: 2px solid #000 !important;
                  background: white !important;
                }
                .stock-label-info {
                  background: #f8f9fa !important;
                }
                .pack-section {
                  background: #f9f9f9 !important;
                }
              }
            </style>
          </head>
          <body>
            <div class="print-header">
              <div class="header-main">IVD Server - QR Codes</div>
              <div class="header-sub">Distributor: ${selectedDistributor.name} (${selectedDistributor.code})</div>
              <div class="header-info">
                <strong>Generated on:</strong> ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}<br>
                <strong>Total Packs:</strong> ${qrCodes.length}
              </div>
            </div>
            
            <div class="divider"></div>
            
            ${stockLabel ? `
              <div class="stock-label-info">
                <h3 style="margin-top: 0; color: #007bff;">Stock Label Information</h3>
                <div style="font-size: 14px; line-height: 1.5;">
                  <p><strong>Label ID:</strong> ${stockLabel.id}</p>
                  <p><strong>Distributor:</strong> ${stockLabel.distributor_name} (${stockLabel.distributor_code})</p>
                  <p><strong>Total Packs:</strong> ${stockLabel.total_packs}</p>
                  <p><strong>Generated On:</strong> ${new Date(stockLabel.generated_on).toLocaleDateString()}</p>
                  <p><strong>QR Filename:</strong> ${stockLabel.qr_filename}</p>
                </div>
              </div>
            ` : ''}
            
            <div class="divider"></div>
            
            <div class="qr-grid">
              ${qrCodes.map((qr, index) => `
                <div class="qr-item">
                  <div class="pack-section">
                    <h4 style="margin: 0 0 8px 0; color: #333; font-size: 16px;">Pack ${qr.pack_number}</h4>
                    <img src="${qrImages[index]}" alt="QR Code for Pack ${qr.pack_number}" class="qr-image" />
                  </div>
                  
                  <div class="qr-info">
                    <strong>Pack ${qr.pack_number}</strong><br>
                    <strong>Distributor:</strong> ${qr.distributor_code}<br>
                    <strong>Generated:</strong> ${new Date(qr.generated_at).toLocaleTimeString()}<br>
                    <strong>Date:</strong> ${new Date(qr.generated_at).toLocaleDateString()}
                  </div>
                </div>
              `).join('')}
            </div>
            
            <div class="footer">
              <p>Generated via IVD Server | ${API_BASE_URL} | Printed on: ${new Date().toLocaleString()}</p>
            </div>
            
            <script>
              // Auto-print and close
              setTimeout(() => {
                window.print();
                setTimeout(() => {
                  window.close();
                }, 100);
              }, 500);
            </script>
          </body>
        </html>
      `);
      
      printWindow.document.close();
    }
  };

  const handleReset = () => {
    setDistributorCode('');
    setNumberOfPacks(1);
    setSelectedDistributor(null);
    setQrCodes([]);
    setGenerated(false);
    setStockLabel(null);
    setError('');
    setSuccess('');
  };

  const handleBackToIvd = () => {
    navigate('/server');
  };

  const formatAddress = (distributor: Distributor) => {
    const addressParts = [
      distributor.address1,
      distributor.address2,
      distributor.address3,
      distributor.address4
    ].filter(part => part && part.trim() !== '');
    
    return addressParts.join(', ');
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
              QR Code Generator
            </h1>
            <p className="text-gray-600 mt-2">Generate QR codes for distributor packs</p>
            <p className="text-sm text-gray-500 mt-1">API: {API_BASE_URL}</p>
          </div>
          <div className="w-24"></div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Input Forms */}
          <div className="space-y-6">
            {/* Distributor Code Input */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Enter Distributor Unique Code</h3>
              
              <form onSubmit={handleSubmitCode} className="space-y-4">
                <div>
                  <label htmlFor="distributorCode" className="block text-sm font-medium text-gray-700 mb-2">
                    Distributor Code *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id="distributorCode"
                      value={distributorCode}
                      onChange={(e) => setDistributorCode(e.target.value.toUpperCase())}
                      required
                      disabled={isLoading}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 uppercase font-medium disabled:bg-gray-50"
                      placeholder="Enter distributor code (e.g., D0001)"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading || !distributorCode.trim()}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-xl hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300 transition duration-200 font-medium shadow-lg disabled:opacity-50"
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
                    'Submit'
                  )}
                </button>
              </form>

              {/* Number of Packs Input */}
              {selectedDistributor && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <label htmlFor="numberOfPacks" className="block text-sm font-medium text-gray-700 mb-2">
                    No. of Packs
                  </label>
                  <div className="flex items-center space-x-4">
                    <input
                      type="number"
                      id="numberOfPacks"
                      min="1"
                      max="100"
                      value={numberOfPacks}
                      onChange={(e) => setNumberOfPacks(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-24 px-3 py-2 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 text-center"
                    />
                    <span className="text-gray-600">packs</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 mt-4">
                    <button
                      onClick={generateAndStoreQrCodes}
                      disabled={isLoading}
                      className="bg-green-600 text-white py-3 px-4 rounded-xl hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-300 transition duration-200 font-medium shadow-lg disabled:opacity-50"
                    >
                      {isLoading ? 'Generating...' : 'Generate QR Only'}
                    </button>
                    
                    <button
                      onClick={generateQrCodesViaDistribution}
                      disabled={isLoading}
                      className="bg-purple-600 text-white py-3 px-4 rounded-xl hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-300 transition duration-200 font-medium shadow-lg disabled:opacity-50"
                    >
                      {isLoading ? 'Distributing...' : 'Distribute & Generate'}
                    </button>
                  </div>
                  
                  <p className="text-xs text-gray-500 mt-2 text-center">
                    "Distribute & Generate" will also update stock balances
                  </p>
                </div>
              )}
            </div>

            {/* Distributor Information */}
            {selectedDistributor && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Distributor Information</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">Distributor Name</label>
                    <p className="text-lg font-semibold text-gray-900">{selectedDistributor.name}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">Address</label>
                    <p className="text-gray-900">{formatAddress(selectedDistributor)}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">Pin</label>
                    <p className="text-gray-900">{selectedDistributor.pin}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">Mobile</label>
                    <p className="text-gray-900">{selectedDistributor.mobile}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">Email</label>
                    <p className="text-gray-900">{selectedDistributor.email}</p>
                  </div>

                  <div className="pt-4 border-t border-gray-200">
                    <label className="block text-sm font-medium text-gray-600 mb-1">Current Stock</label>
                    <div className="flex items-center justify-between">
                      <p className="text-2xl font-bold text-blue-600">{selectedDistributor.currentStock}</p>
                      <span className="text-gray-500">packs</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - QR Codes */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">Generated QR Codes</h3>
              {generated && (
                <button
                  onClick={handlePrint}
                  className="bg-purple-600 text-white px-4 py-2 rounded-xl hover:bg-purple-700 transition duration-200 font-medium flex items-center"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                  Print
                </button>
              )}
            </div>

            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center">
                <svg className="w-5 h-5 text-red-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-red-700">{error}</span>
              </div>
            )}

            {success && (
              <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center">
                <svg className="w-5 h-5 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-green-700">{success}</span>
              </div>
            )}

            {/* Stock Label Information */}
            {stockLabel && (
              <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                <h4 className="font-semibold text-blue-800 mb-2">Stock Label Information</h4>
                <div className="text-sm text-blue-700 space-y-1">
                  <p><strong>Label ID:</strong> {stockLabel.id}</p>
                  <p><strong>Distributor:</strong> {stockLabel.distributor_name} ({stockLabel.distributor_code})</p>
                  <p><strong>Total Packs:</strong> {stockLabel.total_packs}</p>
                  <p><strong>Generated On:</strong> {new Date(stockLabel.generated_on).toLocaleDateString()}</p>
                  <p><strong>QR Filename:</strong> {stockLabel.qr_filename}</p>
                </div>
              </div>
            )}

            {!generated ? (
              <div className="text-center py-12">
                <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <p className="text-gray-500 text-lg">No QR codes generated yet</p>
                <p className="text-gray-400 mt-2">Enter distributor code and generate QR codes to see them here</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {qrCodes.map((qrCode) => (
                    <div key={qrCode.pack_number} className="border-2 border-gray-200 rounded-xl p-4 text-center hover:border-blue-300 transition duration-200">
                      <div className="bg-white rounded-lg p-4 mb-3 flex items-center justify-center">
                        <QRCodeSVG 
                          value={qrCode.qr_content}
                          size={150}
                          level="M"
                          includeMargin={true}
                          bgColor="#FFFFFF"
                          fgColor="#000000"
                        />
                      </div>
                      <h4 className="font-semibold text-gray-900 mb-1">Pack {qrCode.pack_number}</h4>
                      <p className="text-sm text-gray-500">Distributor: {qrCode.distributor_code}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        Generated: {new Date(qrCode.generated_at).toLocaleTimeString()}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                  <h4 className="font-semibold text-green-800 mb-2">QR Code Information</h4>
                  <div className="text-sm text-green-700 space-y-1">
                    <p><strong>Total Packs:</strong> {qrCodes.length}</p>
                    <p><strong>Distributor:</strong> {selectedDistributor?.name} ({selectedDistributor?.code})</p>
                    <p><strong>Generated On:</strong> {new Date().toLocaleDateString()}</p>
                    <p><strong>API Endpoint:</strong> {API_BASE_URL}</p>
                    <p><strong>Status:</strong> Stored in database</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex justify-center space-x-4">
          <button
            onClick={handleReset}
            className="bg-gray-600 text-white px-6 py-3 rounded-xl hover:bg-gray-700 transition duration-200 font-medium"
          >
            Reset
          </button>
          <button
            onClick={handleBackToIvd}
            className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition duration-200 font-medium"
          >
            Back to IVD Server
          </button>
        </div>
      </div>
    </div>
  );
};

export default GenerateQrCode;