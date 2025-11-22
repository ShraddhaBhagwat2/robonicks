import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { QRCodeSVG } from "qrcode.react";
import { createRoot } from "react-dom/client";

// Update this to match your backend base URL
const API_BASE_URL = "https://robonik-project-production.up.railway.app";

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
  qr_content: string; // exact string returned by backend
  qr_image?: string; // optional image filename on server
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
  const [numberOfPacks, setNumberOfPacks] = useState<number>(1);
  const [qrCodes, setQrCodes] = useState<QrCodeData[]>([]);
  const [stockLabel, setStockLabel] = useState<StockLabel | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getAuthToken = () => localStorage.getItem("token");

  // Fetch distributor details
  const fetchDistributorDetails = async (code: string) => {
    setIsLoading(true);
    setError("");
    setSelectedDistributor(null);

    try {
      const token = getAuthToken();
      const res = await axios.get(`${API_BASE_URL}/dis/dist/${code}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const distributor = res.data;
      // optional: add mock stock if backend doesn't return it
      setSelectedDistributor({ ...distributor, currentStock: distributor.currentStock ?? Math.floor(Math.random() * 50) + 10 });
      setSuccess("Distributor found");
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.detail || "Failed to fetch distributor");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!distributorCode.trim()) {
      setError("Please enter distributor code");
      return;
    }
    fetchDistributorDetails(distributorCode.toUpperCase());
  };

  // Generate and store QR codes on backend
  const generateAndStoreQrCodes = async () => {
    if (!selectedDistributor) {
      setError("Select distributor first");
      return;
    }
    if (numberOfPacks < 1) {
      setError("Invalid number of packs");
      return;
    }

    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      const token = getAuthToken();
      const timestamp = new Date().toISOString();

      const payload = {
        distributor_code: selectedDistributor.code,
        distributor_name: selectedDistributor.name,
        total_packs: numberOfPacks,
        packs: Array.from({ length: numberOfPacks }, (_, i) => ({
          pack_number: i + 1,
          distributor_code: selectedDistributor.code,
          distributor_name: selectedDistributor.name,
          timestamp: timestamp,
          type: "IVD_PACK"
        }))
      };

      const res = await axios.post(`${API_BASE_URL}/stock/generate-qr-codes`, payload, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }
      });

      const { stock_label, qr_codes } = res.data;

      setStockLabel(stock_label);
      setQrCodes(qr_codes);
      setSuccess(`Generated ${qr_codes.length} QR code(s)`);
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.detail || "Failed to generate QR codes");
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Convert a QR content string (exact from backend) into a PNG data URL.
   * We render a <QRCodeSVG/> into a hidden container, serialize the svg, draw it on canvas and return PNG dataURL.
   */
  const generateQRDataUrl = (text: string, size = 300): Promise<string> => {
    return new Promise((resolve, reject) => {
      // create container offscreen
      const container = document.createElement("div");
      container.style.position = "fixed";
      container.style.left = "-9999px";
      container.style.top = "-9999px";
      document.body.appendChild(container);

      try {
        const root = createRoot(container);
        root.render(<QRCodeSVG value={text} size={size} level="M" includeMargin={true} />);

        // wait for next frame so svg is in DOM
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
                // ensure white bg (some QR readers need contrast)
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

  // helper to create small printable card html for a pack
  const makeQRCardHtml = (pack: QrCodeData, imgDataUrl: string) => {
    return `
      <div class="qr-card">
        <div class="pack-title">📦 Pack ${pack.pack_number}</div>
        <div class="qr-img"><img src="${imgDataUrl}" alt="QR Pack ${pack.pack_number}" /></div>
        <div class="qr-meta">
          <div><strong>Distributor:</strong> ${pack.distributor_code}</div>
          <div><strong>Generated:</strong> ${new Date(pack.generated_at).toLocaleString('en-GB')}</div>
        </div>
      </div>
    `;
  };

  // Popup-safe print (open window first)
  const handlePrint = async () => {
    if (!selectedDistributor || qrCodes.length === 0) {
      setError("No QR codes to print");
      return;
    }

    // Open window immediately (user-initiated) to avoid popup blocking
    const w = window.open("", "_blank", "noopener,noreferrer");
    if (!w) {
      setError("Popup blocked. Please allow popups for this site.");
      return;
    }

    // temporary content while we prepare images
    w.document.write(`<html><body><h3 style=\"font-family:Arial\">Preparing QR codes...</h3></body></html>`);
    w.document.close();

    setIsLoading(true);
    setError("");

    try {
      const images = await Promise.all(qrCodes.map(q => generateQRDataUrl(q.qr_content, 300)));

      const rows: string[] = [];
      for (let i = 0; i < qrCodes.length; i += 2) {
        const left = makeQRCardHtml(qrCodes[i], images[i]);
        const right = qrCodes[i + 1] ? makeQRCardHtml(qrCodes[i + 1], images[i + 1]) : `<div class="qr-card empty"></div>`;
        rows.push(`<div class="qr-row">${left}${right}</div>`);
      }

      const printHtml = `
        <!doctype html>
        <html>
          <head>
            <meta charset="utf-8" />
            <title>QR Codes - ${selectedDistributor.name}</title>
            <style>
              body{font-family:Arial;margin:20px;color:#111}
              .header{text-align:center;margin-bottom:12px}
              .qr-row{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:18px}
              .qr-card{border:2px solid #2c3e50;padding:12px;border-radius:10px;text-align:center;background:#fff}
              .qr-card.empty{border:none;background:transparent}
              .pack-title{font-size:18px;color:#c0392b;font-weight:700;margin-bottom:8px}
              .qr-img{padding:6px;background:#f8f9fa;border-radius:6px}
              .qr-img img{width:200px;height:200px;object-fit:contain}
              .qr-meta{margin-top:10px;font-size:13px;background:#eef6ff;padding:8px;border-radius:6px}
              @media print{body{margin:10mm}.qr-row{gap:8px}}
            </style>
          </head>
          <body>
            <div class="header">
              <h1>IVD SERVER — Stock Distribution</h1>
              <div><small>Distributor: ${selectedDistributor.name} (${selectedDistributor.code})</small></div>
            </div>

            <div class="grid">${rows.join('\n')}</div>

            <script>
              setTimeout(()=>{window.print(); setTimeout(()=>window.close(),700)},500);
            </script>
          </body>
        </html>
      `;

      w.document.open();
      w.document.write(printHtml);
      w.document.close();

    } catch (err: any) {
      console.error(err);
      setError("Failed to prepare printable QR codes. See console for details.");
      w.close();
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setDistributorCode("");
    setSelectedDistributor(null);
    setNumberOfPacks(1);
    setQrCodes([]);
    setStockLabel(null);
    setError("");
    setSuccess("");
  };

  const formatAddress = (d: Distributor | null) => {
    if (!d) return "";
    const parts = [d.address1, d.address2, d.address3, d.address4].filter(Boolean) as string[];
    return parts.join(", ");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <button onClick={() => navigate('/server')} className="text-blue-600">Back to IVD Server</button>
          <div className="text-center">
            <h1 className="text-3xl font-bold">QR Code Generator</h1>
            <p className="text-sm text-gray-500">API: {API_BASE_URL}</p>
          </div>
          <div style={{width:96}} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-bold mb-4">Enter Distributor Unique Code</h3>

              <form onSubmit={handleSearch} className="space-y-4">
                <div>
                  <label className="block text-sm">Distributor Code</label>
                  <input value={distributorCode} onChange={(e)=>setDistributorCode(e.target.value.toUpperCase())} className="w-full border px-3 py-2 rounded" placeholder="D0001" />
                </div>

                <button type="submit" disabled={isLoading} className="bg-blue-600 text-white px-4 py-2 rounded">
                  {isLoading ? 'Searching...' : 'Submit'}
                </button>
              </form>

              {selectedDistributor && (
                <div className="mt-6 pt-6 border-t">
                  <label className="block text-sm">No. of Packs</label>
                  <div className="flex items-center gap-4 mt-2">
                    <input type="number" min={1} value={numberOfPacks} onChange={(e)=>setNumberOfPacks(Math.max(1, parseInt(e.target.value)||1))} className="w-24 border px-2 py-1 rounded" />
                    <button onClick={generateAndStoreQrCodes} className="bg-green-600 text-white px-4 py-2 rounded">{isLoading? 'Generating...':'Generate QR Codes'}</button>
                  </div>
                </div>
              )}
            </div>

            {selectedDistributor && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-xl font-bold mb-4">Distributor Information</h3>
                <p className="font-semibold">{selectedDistributor.name} ({selectedDistributor.code})</p>
                <p className="text-sm mt-2">{formatAddress(selectedDistributor)}</p>
                <p className="text-sm mt-2">Mobile: {selectedDistributor.mobile}</p>
                <p className="text-sm">Email: {selectedDistributor.email}</p>
                <div className="pt-4 border-t mt-4">
                  <p className="text-2xl font-bold text-blue-600">{selectedDistributor.currentStock}</p>
                  <p className="text-sm text-gray-500">packs</p>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">Generated QR Codes</h3>
              {qrCodes.length > 0 && (
                <div className="flex gap-2">
                  <button onClick={handlePrint} className="bg-purple-600 text-white px-4 py-2 rounded">Print</button>
                  <button onClick={handleReset} className="bg-gray-600 text-white px-4 py-2 rounded">Reset</button>
                </div>
              )}
            </div>

            {error && <div className="mb-4 p-3 bg-red-50 text-red-700">{error}</div>}
            {success && <div className="mb-4 p-3 bg-green-50 text-green-700">{success}</div>}

            {!qrCodes.length ? (
              <div className="text-center py-12 text-gray-500">No QR codes generated yet</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {qrCodes.map(q => (
                  <div key={q.pack_number} className="border p-4 rounded text-center">
                    <QRCodeSVG value={q.qr_content} size={150} includeMargin />
                    <div className="mt-2 font-semibold">Pack {q.pack_number}</div>
                    <div className="text-sm text-gray-500">{q.distributor_code}</div>
                    <div className="text-xs text-gray-400">{new Date(q.generated_at).toLocaleString('en-GB')}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default GenerateQrCode;
