import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import {
  loginWithMobilePassword,
  registerRetailerAccount,
  sendResetEmail,
} from '../services/agencyService';

interface AuthModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

type Mode = 'login' | 'register' | 'forgot';

export default function AuthModal({ onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<Mode>('login');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [shopName, setShopName] = useState('');
  const [shopType, setShopType] = useState('Kirana / General Store');
  const [shopAddress, setShopAddress] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!mobile.trim() || !password) {
      setError('Enter your mobile number and password.');
      return;
    }
    setLoading(true);
    try {
      await loginWithMobilePassword(mobile, password);
      onSuccess();
    } catch {
      setError('Mobile number or password is invalid.');
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e: FormEvent) {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!fullName.trim() || !mobile.trim() || password.length < 6 || !shopName.trim() || !shopAddress.trim()) {
      setError('Please fill Full Name, Mobile Number, Password (6+ chars), Shop Name, and Village/Address.');
      return;
    }
    setLoading(true);
    try {
      await registerRetailerAccount(
        {
          fullName: fullName.trim(),
          phone: mobile.trim(),
          email: email.trim() || undefined,
          shopName: shopName.trim(),
          shopType,
          gstNumber: gstNumber.trim() || undefined,
          shopAddress: shopAddress.trim(),
        },
        password,
      );
      setMode('login');
      setPassword('');
      setNotice('Account created! Please login with your mobile number and password.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleForgot(e: FormEvent) {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!email.trim() || !email.includes('@')) {
      setError('Enter your registered email address.');
      return;
    }
    setLoading(true);
    try {
      await sendResetEmail(email);
      setNotice('Password reset link sent! Check your email inbox or spam folder.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send reset email.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 800 }}>
              {mode === 'login'
                ? 'Retailer & Admin Login'
                : mode === 'register'
                  ? 'Create Retailer Account'
                  : 'Reset Password'}
            </h2>
            <p style={{ fontSize: 13, color: '#6b7280' }}>
              {mode === 'login'
                ? 'Sign in with your registered mobile number'
                : mode === 'register'
                  ? 'Join Lakshmi Venkateswara Agencies'
                  : 'We will send a reset link to your email'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: '#f3f4f6', border: 'none', borderRadius: 8, width: 32, height: 32, display: 'grid', placeItems: 'center' }}
          >
            <X size={18} />
          </button>
        </div>

        {error ? (
          <div style={{ background: '#fdecee', color: '#b91c1c', padding: '10px 12px', borderRadius: 10, fontSize: 13, fontWeight: 700, marginBottom: 12 }}>
            {error}
          </div>
        ) : null}
        {notice ? (
          <div style={{ background: '#dcfce7', color: '#15803d', padding: '10px 12px', borderRadius: 10, fontSize: 13, fontWeight: 700, marginBottom: 12 }}>
            {notice}
          </div>
        ) : null}

        {mode === 'login' ? (
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input
              className="input"
              placeholder="Mobile Number (or Admin: 9705567345)"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
            />
            <input
              className="input"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => {
                setError('');
                setNotice('');
                setMode('forgot');
              }}
              style={{ alignSelf: 'flex-end', background: 'none', border: 'none', color: '#d71920', fontSize: 12.5, fontWeight: 700 }}
            >
              Forgot Password?
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Signing in...' : 'Login'}
            </button>
            <p style={{ textAlign: 'center', fontSize: 13, color: '#6b7280', marginTop: 4 }}>
              New retailer?{' '}
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setNotice('');
                  setMode('register');
                }}
                style={{ background: 'none', border: 'none', color: '#d71920', fontWeight: 800 }}
              >
                Register Shop
              </button>
            </p>
          </form>
        ) : null}

        {mode === 'register' ? (
          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input className="input" placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            <input className="input" placeholder="Mobile Number" value={mobile} onChange={(e) => setMobile(e.target.value)} />
            <input className="input" placeholder="Email Address (Optional, for reset)" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className="input" type="password" placeholder="Create Password (6+ chars)" value={password} onChange={(e) => setPassword(e.target.value)} />
            <input className="input" placeholder="Shop Name" value={shopName} onChange={(e) => setShopName(e.target.value)} />
            <input className="input" placeholder="Shop Type (e.g. Kirana)" value={shopType} onChange={(e) => setShopType(e.target.value)} />
            <input className="input" placeholder="Village & Address" value={shopAddress} onChange={(e) => setShopAddress(e.target.value)} />
            <input className="input" placeholder="GST Number (Optional)" value={gstNumber} onChange={(e) => setGstNumber(e.target.value)} />
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
            <button
              type="button"
              onClick={() => setMode('login')}
              style={{ background: 'none', border: 'none', color: '#6b7280', fontSize: 13, fontWeight: 700 }}
            >
              Already registered? Back to Login
            </button>
          </form>
        ) : null}

        {mode === 'forgot' ? (
          <form onSubmit={handleForgot} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input
              className="input"
              type="email"
              placeholder="Registered Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
            <button
              type="button"
              onClick={() => setMode('login')}
              style={{ background: 'none', border: 'none', color: '#6b7280', fontSize: 13, fontWeight: 700 }}
            >
              Back to Login
            </button>
          </form>
        ) : null}
      </div>
    </div>
  );
}
