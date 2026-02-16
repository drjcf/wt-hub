import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../services/auth.jsx';

export default function Login() {
  const navigate = useNavigate();
  const { signIn, signUp, signInWithGoogle } = useAuth();
  const [mode, setMode] = useState('signin'); // signin | signup
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === 'signup') {
        await signUp(email, password, name);
      } else {
        await signIn(email, password);
      }
      navigate('/');
    } catch (err) {
      const msg = err.code === 'auth/invalid-credential' ? 'Invalid email or password.'
        : err.code === 'auth/email-already-in-use' ? 'An account with this email already exists.'
        : err.code === 'auth/weak-password' ? 'Password must be at least 6 characters.'
        : err.message;
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError(null);
    try {
      await signInWithGoogle();
      navigate('/');
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user') {
        setError(err.message);
      }
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        {/* Logo */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 14,
            background: 'linear-gradient(135deg, #4FC3F7, #0288D1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 24, fontWeight: 800, color: '#fff',
            boxShadow: '0 4px 16px rgba(79,195,247,0.3)',
          }}>W</div>
        </div>

        <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4, color: '#1a1a1a' }}>
          {mode === 'signup' ? 'Create Account' : 'Welcome Back'}
        </h1>
        <p style={{ fontSize: 13, color: '#888', marginBottom: 24 }}>
          {mode === 'signup'
            ? 'Join the AI 2030 Workforce Transformation Hub'
            : 'Sign in to the Workforce Transformation Hub'}
        </p>

        {/* Google Sign In */}
        <button
          onClick={handleGoogle}
          style={{
            width: '100%', padding: '10px 16px', borderRadius: 10,
            border: '1px solid #E0E0E0', background: '#fff', cursor: 'pointer',
            fontSize: 14, fontWeight: 600, color: '#444',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            marginBottom: 20, transition: 'all 0.15s',
          }}
          onMouseEnter={e => e.target.style.background = '#F8F9FA'}
          onMouseLeave={e => e.target.style.background = '#fff'}
        >
          <svg width="18" height="18" viewBox="0 0 18 18"><path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4"/><path d="M9.003 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9.003 18z" fill="#34A853"/><path d="M3.964 10.71c-.18-.54-.282-1.117-.282-1.71s.102-1.17.282-1.71V4.958H.957C.347 6.173 0 7.548 0 9s.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/><path d="M9.003 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.464.891 11.428 0 9.002 0 5.48 0 2.438 2.017.957 4.958L3.964 7.29c.708-2.127 2.692-3.71 5.036-3.71z" fill="#EA4335"/></svg>
          Continue with Google
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <div style={{ flex: 1, height: 1, background: '#E0E0E0' }} />
          <span style={{ fontSize: 12, color: '#aaa' }}>or</span>
          <div style={{ flex: 1, height: 1, background: '#E0E0E0' }} />
        </div>

        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <div style={{ marginBottom: 12 }}>
              <label className="label" style={{ textAlign: 'left' }}>NAME</label>
              <input className="input" type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Your full name" />
            </div>
          )}

          <div style={{ marginBottom: 12 }}>
            <label className="label" style={{ textAlign: 'left' }}>EMAIL</label>
            <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label className="label" style={{ textAlign: 'left' }}>PASSWORD</label>
            <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required minLength={6} />
          </div>

          {error && (
            <div className="callout callout-orange" style={{ marginBottom: 16, fontSize: 13 }}>{error}</div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-lg btn-full"
            disabled={loading}
          >
            {loading ? '⏳' : mode === 'signup' ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div style={{ marginTop: 16, fontSize: 13, color: '#888' }}>
          {mode === 'signin' ? (
            <>Don't have an account? <button style={{ color: 'var(--blue-600)', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 600, fontSize: 13 }} onClick={() => { setMode('signup'); setError(null); }}>Create one</button></>
          ) : (
            <>Already have an account? <button style={{ color: 'var(--blue-600)', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 600, fontSize: 13 }} onClick={() => { setMode('signin'); setError(null); }}>Sign in</button></>
          )}
        </div>

        <button
          style={{ marginTop: 16, color: '#aaa', border: 'none', background: 'none', cursor: 'pointer', fontSize: 12 }}
          onClick={() => navigate('/')}
        >
          ← Back to Hub (browse without signing in)
        </button>
      </div>
    </div>
  );
}
