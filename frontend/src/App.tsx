import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import LoginPage from './pages/Auth/Login';
import DashboardPage from './pages/IVD/Dashboard';
import LabRegistration from './pages/Lab/LabRegistration';
import ControlPanel from './pages/IVD/Dashboard';
import IvdServer from './pages/IVD/IvdServer';
import DistributorRegistration from './pages/Distributor/DistributorRegistration';
import SummaryStock from './pages/Distributor/SummaryStock';
import GenerateQrCode from './pages/Distributor/LabData';
import IvdServerDashboard from './pages/Lab/LabDash';
import SummaryAllApp from './pages/Lab/LabDash';
import Stock from './pages/Distributor/Stock';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<ControlPanel />} />
          <Route path="/server" element={<IvdServer/>}/>
          <Route path="/DisReg" element={<DistributorRegistration/>}/>
          <Route path="/PreRegLab" element={<LabRegistration/>}/>
          <Route path="/Summary" element={<SummaryStock/>}/>
          <Route path="/Labdata" element={<GenerateQrCode/>}/>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/labdash" element={<SummaryAllApp/>}/>
          <Route path="/stock" element={<Stock/>}/>
        </Routes>
      </div>
    </Router>
  );
}

export default App;