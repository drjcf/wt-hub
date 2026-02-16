import { useState, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Library from './pages/Library.jsx';
import AssetDetail from './pages/AssetDetail.jsx';
import Editorial from './pages/Editorial.jsx';
import Analytics from './pages/Analytics.jsx';
import Submit from './pages/Submit.jsx';
import Docs from './pages/Docs.jsx';
import Login from './pages/Login.jsx';
import { fetchQueue } from './services/api.js';
import { useAuth } from './services/auth.jsx';

export default function App() {
  const location = useLocation();
  const { loading, isEditor } = useAuth();
  const [queueCount, setQueueCount] = useState(0);

  // Fetch queue count for nav badge
  useEffect(() => {
    if (isEditor) {
      fetchQueue()
        .then(data => setQueueCount(data.assets?.length || 0))
        .catch(() => {});
    }
  }, [isEditor, location.pathname]);

  // Don't show header on login page
  const isLoginPage = location.pathname === '/login';

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'linear-gradient(135deg, #0D1B2A, #1B3A5C)',
      }}>
        <div style={{ textAlign: 'center', color: '#fff' }}>
          <div style={{
            width: 48, height: 48, borderRadius: 14, margin: '0 auto 16px',
            background: 'linear-gradient(135deg, #4FC3F7, #0288D1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 24, fontWeight: 800, animation: 'pulse 1.5s infinite',
          }}>W</div>
          <div style={{ fontSize: 14, opacity: 0.6 }}>Loading Hub...</div>
        </div>
      </div>
    );
  }

  if (isLoginPage) {
    return <Login />;
  }

  return (
    <div className="app-container">
      <Header queueCount={queueCount} />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Library />} />
          <Route path="/asset/:assetId" element={<AssetDetail />} />
          <Route path="/editorial" element={<Editorial />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/submit" element={<Submit />} />
          <Route path="/docs" element={<Docs />} />
        </Routes>
      </main>
    </div>
  );
}
