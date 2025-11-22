// src/pages/SummaryAll.tsx
import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

/*
SummaryAll.tsx
- Shows aggregated summary for ALL distributors
- Provides Add / Transfer Stock modal (superadmin -> distributor) which calls POST /stock/distribute
- Expects backend endpoints:
  GET  /dis/stock-summary        -> returns array of summaries (recommended)
  GET  /dis/distributors
  GET  /stock/items
  POST /stock/distribute
- Token is read from localStorage.getItem('token')
- Tailwind classes used; adjust if not using Tailwind
*/

const API_BASE = "https://robonik-project-production.up.railway.app";
const CHART_COLORS = ["#4F46E5", "#06B6D4", "#F59E0B"];
const getAuthToken = () => localStorage.getItem("token");

const api = axios.create({ baseURL: API_BASE, timeout: 15000 });
api.interceptors.request.use((cfg) => {
  const t = getAuthToken();
  if (t && cfg.headers) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

export default function SummaryAllApp() {
  return (
    
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <Link to="/summary-stock" className="text-xl font-bold text-indigo-600">
              IVD Stock Dashboard
            </Link>
            <div className="flex gap-3 items-center">
              <Link to="/summary-stock" className="text-sm text-gray-700 hover:text-indigo-600">
                Summary
              </Link>
              <Link to="/stock-items" className="text-sm text-gray-700 hover:text-indigo-600">
                Stock Items
              </Link>
              <button
                onClick={() => {
                  localStorage.removeItem("token");
                  window.location.reload();
                }}
                className="text-sm text-red-500"
              >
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

  useEffect(() => {
    fetchAllSummaries();
  }, []);

  async function fetchAllSummaries() {
    setIsLoading(true);
    setError("");
    try {
      // Prefer single aggregated endpoint on server:
      // GET /dis/stock-summary  -> returns array of summaries
      const res = await api.get("/dis/stock-summary");
      setSummaryList(res.data || []);
    } catch (err) {
      console.error(err);
      setError(
        "Failed to load summaries. Backend must support GET /dis/stock-summary returning an array."
      );
      setSummaryList([]);
    } finally {
      setIsLoading(false);
    }
  }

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

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">All Distributors — Stock Summary</h2>
          <p className="text-sm text-gray-500">Overview across all distributors</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => fetchAllSummaries()} className="px-4 py-2 bg-indigo-600 text-white rounded">
            Refresh
          </button>
          <button onClick={() => setShowAddModal(true)} className="px-4 py-2 bg-green-600 text-white rounded">
            Add / Transfer Stock
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="bg-white p-6 rounded shadow">
          <div className="text-sm text-gray-500">Total Stock (all distributors)</div>
          <div className="text-3xl font-bold">{totals.currentStock}</div>
        </div>
        <div className="bg-white p-6 rounded shadow">
          <div className="text-sm text-gray-500">Low Stock Items (sum)</div>
          <div className="text-3xl font-bold">{totals.low}</div>
        </div>
        <div className="bg-white p-6 rounded shadow">
          <div className="text-sm text-gray-500">Critical Stock Items (sum)</div>
          <div className="text-3xl font-bold">{totals.critical}</div>
        </div>
      </div>

      <div className="bg-white p-6 rounded shadow">
        <h3 className="text-lg font-medium mb-4">Per-distributor Summary</h3>

        {isLoading ? (
          <div>Loading...</div>
        ) : error ? (
          <div className="text-red-500">{error}</div>
        ) : (
          <div className="space-y-4">
            <div style={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summaryList.map((s) => ({ name: s.distributorCode, stock: s.currentStock || 0 }))}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="stock" name="Stock" fill={CHART_COLORS[0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {summaryList.map((s: any) => (
                <div key={s.distributorCode} className="p-4 border rounded flex justify-between items-center">
                  <div>
                    <div className="font-semibold">
                      {s.distributorName} <span className="text-sm text-gray-500">({s.distributorCode})</span>
                    </div>
                    <div className="text-sm text-gray-500">Updated: {new Date(s.lastUpdated).toLocaleString()}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">{s.currentStock}</div>
                    <div className="text-sm text-gray-500">Low: {s.lowStockItems} • Critical: {s.criticalStockItems}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {showAddModal && (
        <AddStockModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            fetchAllSummaries();
          }}
        />
      )}
    </div>
  );
}

function AddStockModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [distributors, setDistributors] = useState<any[]>([]);
  const [stockItems, setStockItems] = useState<any[]>([]);
  const [selectedDistributor, setSelectedDistributor] = useState("");
  const [selectedStockItem, setSelectedStockItem] = useState<number | "">("");
  const [quantity, setQuantity] = useState<number | "">("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDistributors();
    fetchStockItems();
  }, []);

  async function fetchDistributors() {
    try {
      const res = await api.get("/dis/distributors");
      setDistributors(res.data || []);
    } catch (err) {
      console.error(err);
    }
  }

  async function fetchStockItems() {
    try {
      const res = await api.get("/stock/items");
      setStockItems(res.data || []);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleSubmit() {
    setError("");
    if (!selectedDistributor) return setError("Select distributor");
    if (!selectedStockItem) return setError("Select stock item");
    if (!quantity || Number(quantity) <= 0) return setError("Enter valid quantity");

    setIsSubmitting(true);
    try {
      // Option B: transfer with deduction — backend will derive sender from current_user
      const payload = {
        stock_item_id: Number(selectedStockItem),
        receiver_id: Number(selectedDistributor),
        quantity: Number(quantity),
      };
      await api.post("/stock/distribute", payload);
      onSuccess();
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.detail || "Failed to transfer stock");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white w-full max-w-xl p-6 rounded shadow">
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-lg font-semibold">Transfer Stock to Distributor</h4>
          <button onClick={onClose} className="text-gray-500">
            Close
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3">
          <label className="text-sm">Distributor</label>
          <select value={selectedDistributor} onChange={(e) => setSelectedDistributor(e.target.value)} className="p-2 border rounded">
            <option value="">-- select distributor --</option>
            {distributors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.code})
              </option>
            ))}
          </select>

          <label className="text-sm">Stock Item</label>
          <select value={selectedStockItem as any} onChange={(e) => setSelectedStockItem(Number(e.target.value))} className="p-2 border rounded">
            <option value="">-- select stock item --</option>
            {stockItems.map((s: any) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <label className="text-sm">Quantity</label>
          <input type="number" value={quantity as any} onChange={(e) => setQuantity(Number(e.target.value))} className="p-2 border rounded" />

          {error && <div className="text-red-500">{error}</div>}

          <div className="flex justify-end gap-2 mt-4">
            <button onClick={onClose} className="px-4 py-2 border rounded">
              Cancel
            </button>
            <button onClick={handleSubmit} disabled={isSubmitting} className="px-4 py-2 bg-green-600 text-white rounded disabled:opacity-50">
              {isSubmitting ? "Sending..." : "Transfer"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
