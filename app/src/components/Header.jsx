import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../services/auth.jsx';

export default function Header({ queueCount = 0 }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, userProfile, isEditor, signOut } = useAuth();

  const tabs = [
    { path: '/', label: 'Library' },
    { path: '/editorial', label: 'Editorial', badge: queueCount, editorOnly: true },
    { path: '/analytics', label: 'Analytics', editorOnly: true },
    { path: '/docs', label: 'Docs' },
  ];

  const visibleTabs = tabs.filter(t => !t.editorOnly || isEditor);
  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-brand" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
          <img src="/assets/ai2030.png" alt="AI 2030" className="header-logo" />
          <div>
            <div className="header-title">Workforce Transformation Hub</div>
            <div className="header-sub">AI 2030 COMMUNITY</div>
          </div>
        </div>

        <nav className="nav">
          {visibleTabs.map(tab => (
            <button
              key={tab.path}
              className={`nav-btn ${isActive(tab.path) ? 'active' : ''}`}
              onClick={() => navigate(tab.path)}
            >
              {tab.label}
              {tab.badge > 0 && <span className="nav-badge">{tab.badge}</span>}
            </button>
          ))}
        </nav>

        <div className="user-section">
          {user ? (
            <>
              <div className="user-avatar">
                {(userProfile?.name || user.email || 'U').charAt(0).toUpperCase()}
              </div>
              <span className="user-name">{userProfile?.name || user.email}</span>
              <button className="btn-login" onClick={signOut}>Sign Out</button>
            </>
          ) : (
            <button className="btn-login" onClick={() => navigate('/login')}>Sign In</button>
          )}
        </div>
      </div>
    </header>
  );
}
