import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import App from './App';
import './index.css';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import EditorPage from './pages/EditorPage';
import BlockEditorPage from './pages/BlockEditorPage';
import PresentPage from './pages/PresentPage';
import SharePage from './pages/SharePage';
import ImportPage from './pages/ImportPage';
import VersionHistoryPage from './pages/VersionHistoryPage';

import { ProtectedRoute, PublicRoute } from './components/layouts/ProtectedRoutes';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
        
        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/editor/:deckId" element={<EditorPage />} />
          <Route path="/editor-block/:deckId" element={<BlockEditorPage />} />
          <Route path="/present/:deckId" element={<PresentPage />} />
          <Route path="/presenter/:deckId" element={<PresentPage />} />
          <Route path="/import" element={<ImportPage />} />
          <Route path="/versions/:deckId" element={<VersionHistoryPage />} />
          <Route path="/templates" element={<PresentPage />} />
        </Route>
        
        {/* Public Share Page */}
        <Route path="/share/:shareId" element={<SharePage />} />
        
        {/* Root and Catch-all */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
