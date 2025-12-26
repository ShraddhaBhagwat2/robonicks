import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { QRCodeSVG } from "qrcode.react";
import { createRoot } from "react-dom/client";
import { jsPDF } from "jspdf";

// Update this to match your backend base URL
const API_BASE_URL = "http://127.0.0.1:8000";

// Types
interface Distributor {
  id: number;
  code: string;
  name: string;
  email?: string;
  mobile?: string;
  address1?: string;
  address2?: string;
  address3?: string;
  address4?: string;
  pin?: string;
  currentStock?: number;
}

interface QrCodeData {
  pack_number: number;
  distributor_code: string;
  qr_content: string;
  qr_image?: string;
  generated_at: string;
}

interface StockLabel {
  id: number;
  distributor_code: string;
  distributor_name: string;
  total_packs: number;
  generated_on: string;
  qr_filename: string;
}

const GenerateQrCode: React.FC = () => {
  const navigate = useNavigate();

  const [distributorCode, setDistributorCode] = useState("");
  const [selectedDistributor, setSelectedDistributor] = useState<Distributor | null>(null);
  const [numberOfPacks, setNumberOfPacks] = useState<string>("1");
  const [qrCodes, setQrCodes] = useState<QrCodeData[]>([]);
  const [stockLabel, setStockLabel] = useState<StockLabel | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // New state for manual stock management
  const [isEditingStock, setIsEditingStock] = useState(false);
  const [manualStockCount, setManualStockCount] = useState<string>("0");
  const [isUpdatingStock, setIsUpdatingStock] = useState(false);

  const getAuthToken = () => localStorage.getItem("token");

  // Reset form when distributor code changes
  const handleDistributorCodeChange = (code: string) => {
    const upperCode = code.toUpperCase();
    setDistributorCode(upperCode);
    
    // Reset everything if distributor code changes
    if (selectedDistributor && selectedDistributor.code !== upperCode) {
      setSelectedDistributor(null);
      setQrCodes([]);
      setStockLabel(null);
      setError("");
      setSuccess("");
      setIsEditingStock(false);
      setManualStockCount("0");
    }
  };

  // Fetch distributor details
  const fetchDistributorDetails = async (code: string) => {
    setIsSearching(true);
    setError("");
    setSelectedDistributor(null);
    setQrCodes([]);
    setStockLabel(null);
    setSuccess("");
    setIsEditingStock(false);
    setManualStockCount("0");

    try {
      const token = getAuthToken();
      const res = await axios.get(`${API_BASE_URL}/dis/dist/${code}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const distributor = res.data;
      const currentStock = distributor.currentStock ?? 0;
      
      setSelectedDistributor({ 
        ...distributor, 
        currentStock: currentStock
      });
      setManualStockCount(currentStock.toString());
      setSuccess(`✅ Distributor found: ${distributor.name}`);
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.detail || "❌ Failed to fetch distributor details");
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!distributorCode.trim()) {
      setError("❌ Please enter distributor code");
      return;
    }
    fetchDistributorDetails(distributorCode.toUpperCase());
  };

  // Validate and parse integer input with max limit of 99
  const validateIntegerInput = (value: string, max?: number): number | null => {
    if (value.trim() === "") return null;
    
    // Remove any non-digit characters
    const cleanValue = value.replace(/[^\d]/g, '');
    if (cleanValue === "") return null;
    
    const intValue = parseInt(cleanValue, 10);
    if (isNaN(intValue) || intValue < 1) return null;
    
    // Add max limit check (default 99 for packs)
    if (max !== undefined && intValue > max) return null;
    
    return intValue;
  };

  // Update stock count manually
  const handleUpdateStock = async () => {
    if (!selectedDistributor) {
      setError("❌ No distributor selected");
      return;
    }

    const stockValue = validateIntegerInput(manualStockCount);
    if (stockValue === null) {
      setError("❌ Please enter a valid positive integer for stock count");
      return;
    }

    setIsUpdatingStock(true);
    setError("");

    try {
      const token = getAuthToken();
      
      // Update the distributor's current stock
      const updateData = {
        ...selectedDistributor,
        currentStock: stockValue
      };

      await axios.put(
        `${API_BASE_URL}/dis/dist/${selectedDistributor.code}`,
        updateData,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      // Update local state
      setSelectedDistributor(prev => prev ? { ...prev, currentStock: stockValue } : null);
      setSuccess(`✅ Stock count updated to ${stockValue} packs`);
      setIsEditingStock(false);
      
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.detail || "❌ Failed to update stock count");
    } finally {
      setIsUpdatingStock(false);
    }
  };

  // Start editing stock
  const handleEditStock = () => {
    if (selectedDistributor) {
      setManualStockCount((selectedDistributor.currentStock || 0).toString());
      setIsEditingStock(true);
    }
  };

  // Cancel editing stock
  const handleCancelEditStock = () => {
    if (selectedDistributor) {
      setManualStockCount((selectedDistributor.currentStock || 0).toString());
    }
    setIsEditingStock(false);
  };

  // Generate and store QR codes on backend
  const generateAndStoreQrCodes = async () => {
    if (!selectedDistributor) {
      setError("❌ Please select a distributor first");
      return;
    }
    
    // Validate with max limit of 99
    const packsValue = validateIntegerInput(numberOfPacks, 99);
    if (packsValue === null) {
      setError("❌ Number of packs must be between 1 and 99");
      return;
    }

    // UNLIMITED STOCK - No stock check required
    // Simply generate the requested number of QR codes

    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      const token = getAuthToken();
      const timestamp = new Date().toISOString();

      const payload = {
        distributor_code: selectedDistributor.code,
        distributor_name: selectedDistributor.name,
        total_packs: packsValue,
        packs: Array.from({ length: packsValue }, (_, i) => ({
          pack_number: i + 1,
          distributor_code: selectedDistributor.code,
          distributor_name: selectedDistributor.name,
          timestamp: timestamp,
          type: "IVD_PACK"
        }))
      };

      const res = await axios.post(`${API_BASE_URL}/qr/generate-qr-codes`, payload, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }
      });

      const { stock_label, qr_codes } = res.data;

      // NO NEED TO UPDATE STOCK COUNT - STOCK IS UNLIMITED
      // Just update the UI with the generated QR codes

      setStockLabel(stock_label);
      setQrCodes(qr_codes);
      setSuccess(`✅ Generated ${qr_codes.length} QR code(s) for ${selectedDistributor.name}`);
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.detail || "❌ Failed to generate QR codes");
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Convert a QR content string into a PNG data URL
   */
  const generateQRDataUrl = (text: string, size = 300): Promise<string> => {
    return new Promise((resolve, reject) => {
      const container = document.createElement("div");
      container.style.position = "fixed";
      container.style.left = "-9999px";
      container.style.top = "-9999px";
      document.body.appendChild(container);

      try {
        const root = createRoot(container);
        root.render(<QRCodeSVG value={text} size={size} level="M" includeMargin={true} />);

        requestAnimationFrame(() => {
          const svg = container.querySelector("svg");
          if (!svg) {
            root.unmount();
            container.remove();
            return reject(new Error("Failed to render SVG"));
          }

          try {
            const serializer = new XMLSerializer();
            const svgStr = serializer.serializeToString(svg as SVGElement);
            const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
            const url = URL.createObjectURL(blob);

            const img = new Image();
            img.onload = () => {
              try {
                const canvas = document.createElement("canvas");
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext("2d");
                if (!ctx) throw new Error("Canvas not supported");
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0);
                const dataUrl = canvas.toDataURL("image/png");

                URL.revokeObjectURL(url);
                root.unmount();
                container.remove();
                resolve(dataUrl);
              } catch (err) {
                URL.revokeObjectURL(url);
                root.unmount();
                container.remove();
                reject(err);
              }
            };
            img.onerror = (e) => {
              URL.revokeObjectURL(url);
              root.unmount();
              container.remove();
              reject(new Error("Failed to load SVG image"));
            };
            img.src = url;
          } catch (err) {
            root.unmount();
            container.remove();
            reject(err);
          }
        });
      } catch (err) {
        document.body.removeChild(container);
        reject(err);
      }
    });
  };

  // Helper to create printable card HTML
  const makeQRCardHtml = (pack: QrCodeData, imgDataUrl: string) => {
    return `
      <div class="qr-card" style="border: 2px solid #2c3e50; padding: 12px; border-radius: 10px; text-align: center; background: #fff; margin: 10px;">
        <div class="pack-title" style="font-size: 18px; color: #c0392b; font-weight: 700; margin-bottom: 8px;">📦 Pack ${pack.pack_number}</div>
        <div class="qr-img" style="padding: 6px; background: #f8f9fa; border-radius: 6px;">
          <img src="${imgDataUrl}" alt="QR Pack ${pack.pack_number}" style="width: 200px; height: 200px; object-fit: contain;" />
        </div>
        <div class="qr-meta" style="margin-top: 10px; font-size: 13px; background: #eef6ff; padding: 8px; border-radius: 6px;">
          <div><strong>Distributor:</strong> ${pack.distributor_code}</div>
          <div><strong>Generated:</strong> ${new Date(pack.generated_at).toLocaleString('en-GB')}</div>
        </div>
      </div>
    `;
  };

  // Enhanced Print functionality with fallback
  const handlePrint = async () => {
    if (!selectedDistributor || qrCodes.length === 0) {
      setError("❌ No QR codes to print");
      return;
    }

    setIsPrinting(true);
    setError("");

    try {
      const images = await Promise.all(qrCodes.map(q => generateQRDataUrl(q.qr_content, 300)));

      const rows: string[] = [];
      for (let i = 0; i < qrCodes.length; i += 2) {
        const left = makeQRCardHtml(qrCodes[i], images[i]);
        const right = qrCodes[i + 1] ? makeQRCardHtml(qrCodes[i + 1], images[i + 1]) : `<div class="qr-card empty" style="border: none; background: transparent;"></div>`;
        rows.push(`<div class="qr-row" style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 18px;">${left}${right}</div>`);
      }

      const printHtml = `
        <!doctype html>
        <html>
          <head>
            <meta charset="utf-8" />
            <title>QR Codes - ${selectedDistributor.name}</title>
            <style>
              body { 
                font-family: Arial, sans-serif; 
                margin: 20px; 
                color: #111;
                background: #fff;
              }
              .header { 
                text-align: center; 
                margin-bottom: 20px;
                padding-bottom: 15px;
                border-bottom: 2px solid #2c3e50;
              }
              .footer {
                text-align: center,
                margin-top: 20px;
                padding-top: 15px;
                border-top: 1px solid #ccc;
                font-size: 12px;
                color: #666;
              }
              @media print {
                body { margin: 10mm; }
                .qr-row { gap: 8px; margin-bottom: 15px; }
                .header { margin-bottom: 15px; }
              }
            </style>
          </head>
          <body>
            <div class="header">
              <h1 style="margin: 0 0 10px 0; color: #2c3e50;">IVD SERVER — Stock Distribution</h1>
              <div style="font-size: 14px; color: #666;">
                <strong>Distributor:</strong> ${selectedDistributor.name} (${selectedDistributor.code}) | 
                <strong>Generated:</strong> ${new Date().toLocaleString('en-GB')} |
                <strong>Total Packs:</strong> ${qrCodes.length}
              </div>
            </div>

            <div class="grid">${rows.join('\n')}</div>

            <div class="footer">
              Generated by IVD Server System | ${new Date().toLocaleDateString('en-GB')}
            </div>

            <script>
              // Auto-print and close
              setTimeout(() => {
                window.print();
                setTimeout(() => {
                  window.close();
                }, 500);
              }, 1000);
            </script>
          </body>
        </html>
      `;

      // Try to open popup first
      const printWindow = window.open("", "_blank", "width=800,height=600,scrollbars=yes");
      
      if (printWindow) {
        // Popup opened successfully
        printWindow.document.open();
        printWindow.document.write(printHtml);
        printWindow.document.close();
        
        // Focus on the print window
        printWindow.focus();
      } else {
        // Popup blocked - create iframe as fallback
        setSuccess("📄 Opening print dialog... If popup is blocked, check your browser's print dialog.");
        
        const iframe = document.createElement('iframe');
        iframe.style.position = 'fixed';
        iframe.style.right = '0';
        iframe.style.bottom = '0';
        iframe.style.width = '0';
        iframe.style.height = '0';
        iframe.style.border = 'none';
        
        document.body.appendChild(iframe);
        
        const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
        if (iframeDoc) {
          iframeDoc.open();
          iframeDoc.write(printHtml);
          iframeDoc.close();
          
          setTimeout(() => {
            iframe.contentWindow?.print();
            setTimeout(() => {
              document.body.removeChild(iframe);
            }, 1000);
          }, 500);
        }
      }

    } catch (err: any) {
      console.error(err);
      setError("❌ Failed to prepare printable QR codes");
    } finally {
      setIsPrinting(false);
    }
  };

  // Download as PDF functionality with optimized layout - 4 QR codes per page
  const handleDownloadPDF = async () => {
    if (!selectedDistributor || qrCodes.length === 0) {
      setError("❌ No QR codes to download");
      return;
    }

    setIsPrinting(true);
    setError("");

    try {
      const images = await Promise.all(qrCodes.map(q => generateQRDataUrl(q.qr_content, 180))); // Adjusted size for better fit

      // Create new PDF instance with A4 dimensions (210x297 mm)
      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      
      // Fixed parameters for 4 QR codes per page (2x2 grid)
      const qrSize = 60; // Size of each QR code
      const margin = 15; // Page margin
      const gap = 10; // Gap between QR codes
      const cardsPerRow = 2;
      const cardsPerPage = 4;
      const cardWidth = (pageWidth - 2 * margin - gap) / cardsPerRow;
      const cardHeight = qrSize + 25; // QR code + text space
      
      // Calculate positions for 2x2 grid
      const qrPositions = [
        { x: margin, y: 50 },                    // Top-left
        { x: margin + cardWidth + gap, y: 50 },   // Top-right
        { x: margin, y: 50 + cardHeight + gap },  // Bottom-left
        { x: margin + cardWidth + gap, y: 50 + cardHeight + gap } // Bottom-right
      ];

      let currentPage = 0;
      let qrIndex = 0;
      let qrOnCurrentPage = 0;

      // Process all QR codes
      while (qrIndex < qrCodes.length) {
        // If we're starting a new page, add header and reset counter
        if (qrOnCurrentPage === 0) {
          // Add page header with distributor info
          pdf.setFontSize(16);
          pdf.setTextColor(40, 40, 40);
          pdf.text("IVD SERVER — Stock Distribution", pageWidth / 2, 15, { align: 'center' });
          
          pdf.setFontSize(10);
          pdf.setTextColor(100, 100, 100);
          pdf.text(`Distributor: ${selectedDistributor.name} (${selectedDistributor.code})`, margin, 30);
          pdf.text(`Generated: ${new Date().toLocaleString('en-GB')} | Total Packs: ${qrCodes.length}`, margin, 37);
          
          // Add a subtle separator line
          pdf.setDrawColor(200, 200, 200);
          pdf.line(margin, 42, pageWidth - margin, 42);
        }

        // Get position for current QR code
        const posIndex = qrOnCurrentPage % cardsPerPage;
        const position = qrPositions[posIndex];
        
        // Add QR code image
        pdf.addImage(images[qrIndex], 'PNG', position.x, position.y, qrSize, qrSize);
        
        // Add pack information below QR code
        pdf.setFontSize(9);
        pdf.setTextColor(40, 40, 40);
        const packText = `Pack ${qrCodes[qrIndex].pack_number}`;
        pdf.text(packText, position.x + qrSize / 2, position.y + qrSize + 8, { align: 'center' });
        
        pdf.setFontSize(7);
        pdf.setTextColor(100, 100, 100);
        const distributorText = `Dist: ${qrCodes[qrIndex].distributor_code}`;
        pdf.text(distributorText, position.x + qrSize / 2, position.y + qrSize + 13, { align: 'center' });
        
        const dateText = new Date(qrCodes[qrIndex].generated_at).toLocaleDateString('en-GB');
        pdf.text(dateText, position.x + qrSize / 2, position.y + qrSize + 18, { align: 'center' });
        
        // Add a border around each QR card
        pdf.setDrawColor(220, 220, 220);
        pdf.setLineWidth(0.5);
        pdf.roundedRect(position.x - 3, position.y - 3, qrSize + 6, cardHeight, 2, 2);
        
        // Move to next QR code
        qrIndex++;
        qrOnCurrentPage++;
        
        // Check if we need a new page (when we have 4 QR codes on current page)
        if (qrOnCurrentPage === cardsPerPage && qrIndex < qrCodes.length) {
          // Add page footer before new page
          pdf.setFontSize(8);
          pdf.setTextColor(150, 150, 150);
          pdf.text(`Page ${currentPage + 1} | Generated by IVD Server System`, pageWidth / 2, pageHeight - 10, { align: 'center' });
          
          // Add new page
          pdf.addPage();
          currentPage++;
          qrOnCurrentPage = 0;
        }
      }
      
      // Add footer to the last page
      pdf.setFontSize(8);
      pdf.setTextColor(150, 150, 150);
      pdf.text(`Page ${currentPage + 1} | Generated by IVD Server System - ${new Date().toLocaleDateString('en-GB')}`, 
        pageWidth / 2, pageHeight - 10, { align: 'center' });

      // Download the PDF
      pdf.save(`QR_Codes_${selectedDistributor.code}_${new Date().toISOString().split('T')[0]}.pdf`);
      setSuccess(`✅ PDF with ${qrCodes.length} QR codes downloaded successfully!`);

    } catch (err: any) {
      console.error(err);
      setError("❌ Failed to generate PDF");
    } finally {
      setIsPrinting(false);
    }
  };

  const handleReset = () => {
    setDistributorCode("");
    setSelectedDistributor(null);
    setNumberOfPacks("1");
    setQrCodes([]);
    setStockLabel(null);
    setError("");
    setSuccess("");
    setIsEditingStock(false);
    setManualStockCount("0");
  };

  const formatAddress = (d: Distributor | null) => {
    if (!d) return "";
    const parts = [d.address1, d.address2, d.address3, d.address4].filter(Boolean) as string[];
    return parts.join(", ");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-12 gap-6">
          <div className="flex items-center gap-6">
            <button
              onClick={() => navigate('/server')}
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
              QR Code Generator
            </h1>
            <p className="text-slate-400 text-lg">Generate QR codes for stock distribution management</p>
            <div className="mt-2 flex justify-center gap-4 text-sm text-slate-500">
              <span className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-lg shadow-green-500/50"></div>
                Unlimited Stock
              </span>
              <span>•</span>
              <span className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse shadow-lg shadow-blue-500/50"></div>
                Manual Input Only
              </span>
              <span>•</span>
              <span className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse shadow-lg shadow-purple-500/50"></div>
                Max 99 Packs
              </span>
            </div>
          </div>

          <div className="w-24"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Input Forms */}
          <div className="space-y-6">
            {/* Distributor Search Card */}
            <div className="bg-slate-800 bg-opacity-50 rounded-3xl p-8 shadow-2xl backdrop-blur-sm border border-slate-700">
              <h3 className="text-2xl font-bold text-white mb-6">Enter Distributor Code</h3>

              <form onSubmit={handleSearch} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">
                    Distributor Code
                  </label>
                  <input 
                    value={distributorCode} 
                    onChange={(e) => handleDistributorCodeChange(e.target.value)}
                    className="w-full px-4 py-4 bg-slate-700 border-2 border-slate-600 rounded-2xl focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-300 text-white placeholder-slate-400"
                    placeholder="Enter distributor code (e.g., D0001)"
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={isSearching}
                  className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 disabled:from-slate-600 disabled:to-slate-700 text-white px-4 py-4 rounded-2xl transition duration-300 font-medium shadow-lg hover:shadow-xl disabled:shadow-none"
                >
                  {isSearching ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
                      Searching Distributor...
                    </div>
                  ) : (
                    'Search Distributor'
                  )}
                </button>
              </form>

              {/* QR Generation Section */}
              {selectedDistributor && (
                <div className="mt-8 pt-8 border-t border-slate-600">
                  <label className="block text-sm font-medium text-slate-300 mb-4">
                    Number of Packs to Generate (Max: 99)
                  </label>
                  
                  {/* Manual Integer Input with max limit */}
                  <div className="space-y-4">
                    <div className="relative">
                      <input 
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={numberOfPacks}
                        onChange={(e) => {
                          // Remove non-digit characters
                          const cleanValue = e.target.value.replace(/[^\d]/g, '');
                          
                          // Check if value exceeds 99
                          if (cleanValue !== '' && parseInt(cleanValue, 10) > 99) {
                            setError("❌ Maximum 99 packs allowed");
                            setNumberOfPacks("99");
                            return;
                          }
                          
                          setNumberOfPacks(cleanValue === '' ? '' : cleanValue);
                          setError(""); // Clear error if input is valid
                        }}
                        onBlur={(e) => {
                          const value = validateIntegerInput(e.target.value, 99);
                          if (value === null) {
                            setError("❌ Please enter a number between 1 and 99");
                            setNumberOfPacks("1");
                          } else {
                            setNumberOfPacks(value.toString());
                          }
                        }}
                        className="w-full px-4 py-4 bg-slate-700 border-2 border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-white text-lg font-medium text-center"
                        placeholder="Enter number (1-99)"
                        style={{
                          WebkitAppearance: 'none',
                          MozAppearance: 'textfield'
                        }}
                      />
                      <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                        <span className="text-slate-400">packs</span>
                      </div>
                    </div>

                    <button 
                      onClick={generateAndStoreQrCodes} 
                      disabled={isLoading || validateIntegerInput(numberOfPacks, 99) === null}
                      className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 disabled:from-slate-600 disabled:to-slate-700 text-white px-4 py-4 rounded-xl transition duration-300 font-medium shadow-lg hover:shadow-xl disabled:shadow-none"
                    >
                      {isLoading ? (
                        <div className="flex items-center justify-center">
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                          Generating QR Codes...
                        </div>
                      ) : (
                        `Generate QR Codes`
                      )}
                    </button>
                  </div>
                  
                  {/* Stock Information - Show current stock but no limits */}
                  {selectedDistributor.currentStock !== undefined && (
                    <div className="mt-4 p-3 bg-slate-700 rounded-xl border border-slate-600">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-300">Current stock:</span>
                        <span className="font-medium text-cyan-400 text-lg">{selectedDistributor.currentStock} packs</span>
                      </div>
                      <p className="text-emerald-400 text-xs mt-2 flex items-center">
                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Unlimited stock available for QR generation
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Distributor Information Card */}
            {selectedDistributor && (
              <div className="bg-slate-800 bg-opacity-50 rounded-3xl p-8 shadow-2xl backdrop-blur-sm border border-slate-700">
                <h3 className="text-2xl font-bold text-white mb-6">Distributor Information</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-xl text-white">{selectedDistributor.name}</p>
                      <p className="text-cyan-400 font-medium text-lg">{selectedDistributor.code}</p>
                    </div>
                    <span className="bg-emerald-500 bg-opacity-20 text-emerald-400 text-xs px-3 py-1 rounded-full border border-emerald-500 border-opacity-30">Active</span>
                  </div>
                  
                  {formatAddress(selectedDistributor) && (
                    <div>
                      <p className="text-sm text-slate-300">{formatAddress(selectedDistributor)}</p>
                      {selectedDistributor.pin && <p className="text-sm text-slate-400 mt-1">PIN: {selectedDistributor.pin}</p>}
                    </div>
                  )}
                  
                  <div className="flex gap-6 text-sm">
                    {selectedDistributor.mobile && (
                      <div className="flex items-center gap-2 text-slate-300">
                        <span className="text-cyan-400">📱</span>
                        {selectedDistributor.mobile}
                      </div>
                    )}
                    {selectedDistributor.email && (
                      <div className="flex items-center gap-2 text-slate-300">
                        <span className="text-cyan-400">✉️</span>
                        {selectedDistributor.email}
                      </div>
                    )}
                  </div>

                  {/* Current Stock Section with Edit Option */}
                  <div className="pt-6 border-t border-slate-600 mt-4">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="font-semibold text-white">Current Stock</h4>
                      {!isEditingStock && (
                        <button
                          onClick={handleEditStock}
                          className="text-cyan-400 hover:text-cyan-300 text-sm font-medium flex items-center gap-1 transition duration-200"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          Edit Stock
                        </button>
                      )}
                    </div>

                    {isEditingStock ? (
                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                          <input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            value={manualStockCount}
                            onChange={(e) => {
                              // Remove non-digit characters
                              const cleanValue = e.target.value.replace(/[^\d]/g, '');
                              setManualStockCount(cleanValue);
                            }}
                            onBlur={(e) => {
                              const value = validateIntegerInput(e.target.value);
                              if (value === null || value < 0) {
                                setManualStockCount("0");
                              }
                            }}
                            className="flex-1 px-3 py-2 bg-slate-700 border-2 border-cyan-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 text-white text-center"
                            style={{
                              WebkitAppearance: 'none',
                              MozAppearance: 'textfield'
                            }}
                          />
                          <span className="text-slate-300 font-medium">packs</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={handleUpdateStock}
                            disabled={isUpdatingStock || validateIntegerInput(manualStockCount) === null}
                            className="flex-1 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white px-3 py-2 rounded-lg transition duration-300 font-medium text-sm disabled:opacity-50"
                          >
                            {isUpdatingStock ? (
                              <div className="flex items-center justify-center">
                                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>
                                Updating...
                              </div>
                            ) : (
                              'Save'
                            )}
                          </button>
                          <button
                            onClick={handleCancelEditStock}
                            className="flex-1 bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800 text-white px-3 py-2 rounded-lg transition duration-300 font-medium text-sm"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center">
                        <p className="text-4xl font-bold text-cyan-400">{selectedDistributor.currentStock}</p>
                        <p className="text-sm text-slate-400 mt-2">Current Stock (Packs)</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - QR Codes Display */}
          <div className="bg-slate-800 bg-opacity-50 rounded-3xl p-8 shadow-2xl backdrop-blur-sm border border-slate-700">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-bold text-white">Generated QR Codes</h3>
              {qrCodes.length > 0 && (
                <div className="flex gap-3">
                  <button 
                    onClick={handlePrint}
                    disabled={isPrinting}
                    className="bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 text-white px-6 py-3 rounded-xl transition duration-300 font-medium shadow-lg hover:shadow-xl flex items-center disabled:opacity-50"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                    </svg>
                    {isPrinting ? 'Preparing...' : 'Print'}
                  </button>
                  <button 
                    onClick={handleDownloadPDF}
                    disabled={isPrinting}
                    className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white px-6 py-3 rounded-xl transition duration-300 font-medium shadow-lg hover:shadow-xl flex items-center disabled:opacity-50"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    {isPrinting ? 'Generating...' : 'Download PDF (4 per page)'}
                  </button>
                  <button 
                    onClick={handleReset} 
                    className="bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800 text-white px-6 py-3 rounded-xl transition duration-300 font-medium shadow-lg hover:shadow-xl"
                  >
                    Reset
                  </button>
                </div>
              )}
            </div>

            {/* Status Messages */}
            {error && (
              <div className="mb-6 p-4 bg-red-500 bg-opacity-20 border border-red-500 border-opacity-30 rounded-2xl flex items-center">
                <svg className="w-5 h-5 text-red-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-red-300">{error}</span>
              </div>
            )}
            
            {success && (
              <div className="mb-6 p-4 bg-emerald-500 bg-opacity-20 border border-emerald-500 border-opacity-30 rounded-2xl flex items-center">
                <svg className="w-5 h-5 text-emerald-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-emerald-300">{success}</span>
              </div>
            )}

            {/* QR Codes Grid */}
            {!qrCodes.length ? (
              <div className="text-center py-16">
                <svg className="w-20 h-20 text-slate-600 mx-auto mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                </svg>
                <p className="text-slate-400 text-xl mb-3">No QR codes generated yet</p>
                <p className="text-slate-500 text-sm">Search for a distributor and generate QR codes to see them here</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[500px] overflow-y-auto p-2">
                {qrCodes.map(q => (
                  <div key={q.pack_number} className="bg-slate-700 bg-opacity-50 rounded-2xl p-6 text-center backdrop-blur-sm border border-slate-600 hover:border-cyan-500 transition duration-300 hover:shadow-lg">
                    <div className="bg-slate-600 rounded-xl p-4 mb-4">
                      <QRCodeSVG 
                        value={q.qr_content} 
                        size={140} 
                        includeMargin 
                        bgColor="#1e293b"
                        fgColor="#ffffff"
                      />
                    </div>
                    <div className="font-semibold text-white text-lg">Pack {q.pack_number}</div>
                    <div className="text-sm text-cyan-400 font-medium mt-1">{q.distributor_code}</div>
                    <div className="text-xs text-slate-400 mt-2">
                      {new Date(q.generated_at).toLocaleString('en-GB')}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Summary when QR codes are generated */}
            {stockLabel && (
              <div className="mt-8 pt-8 border-t border-slate-600">
                <h4 className="font-semibold text-white text-lg mb-4">Generation Summary</h4>
                <div className="grid grid-cols-2 gap-6 text-sm">
                  <div>
                    <span className="text-slate-400">Total Packs:</span>
                    <p className="font-medium text-white text-lg">{stockLabel.total_packs}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Generated On:</span>
                    <p className="font-medium text-white text-lg">{new Date(stockLabel.generated_on).toLocaleString('en-GB')}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-cyan-400 text-sm">
                      <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      PDF will generate with 4 QR codes per page for optimal printing
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center bg-slate-800 bg-opacity-50 rounded-2xl px-8 py-4 shadow-lg backdrop-blur-sm border border-slate-700">
            <div className="w-3 h-3 bg-green-500 rounded-full mr-4 animate-pulse shadow-lg shadow-green-500/50"></div>
            <span className="text-sm font-medium text-white">
              QR Generator v2.4 - 4 QR/Page PDF • Max 99 Packs • {new Date().toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GenerateQrCode;