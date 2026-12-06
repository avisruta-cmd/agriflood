import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AgriFloodProvider } from './context/AgriFloodContext';
import ShellLayout from './components/ShellLayout';
import LiveTelemetryPage from './pages/LiveTelemetryPage';
import GenotypeAtlasPage from './pages/GenotypeAtlasPage';
import NodesHardwarePage from './pages/NodesHardwarePage';
import AlertsLogsPage from './pages/AlertsLogsPage';

export default function App() {
  return (
    <BrowserRouter>
      <AgriFloodProvider>
        <ShellLayout>
          <Routes>
            <Route path="/" element={<LiveTelemetryPage />} />
            <Route path="/genotypes" element={<GenotypeAtlasPage />} />
            <Route path="/nodes" element={<NodesHardwarePage />} />
            <Route path="/alerts" element={<AlertsLogsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ShellLayout>
      </AgriFloodProvider>
    </BrowserRouter>
  );
}
