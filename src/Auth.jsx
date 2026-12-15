import React, { useState } from 'react';
import { supabase } from './supabase';
import { Mail, Lock, User, Eye, EyeOff } from 'lucide-react';

export default function Auth({ onLogin, lang = 'en' }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('error');

  const kh = lang === 'km';

  const socialLogin = async (provider) => {
    if (loading) return;
    setLoading(true);
    setMessage('');

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: window.location.origin }
      });
      if (error) throw error;
    } catch (error) {
      setMessage(error.message);
      setLoading(false);
    }
  };

  const signIn = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setMessage('');

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });
      if (error) throw error;
      onLogin?.(data.user);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setMessage('');

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { display_name: name.trim() } }
      });

      if (error) throw error;

      if (data.session) {
        onLogin?.(data.user);
      } else {
        setMessage(kh
          ? 'សូមពិនិត្យ Email ដើម្បីបញ្ជាក់គណនីរបស់អ្នក។'
          : 'Please check your email to confirm your account.');
        setMessageType('success');
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async () => {
    if (!email.trim()) {
      setMessage(kh ? 'សូមបញ្ចូល Email ជាមុនសិន។' : 'Please enter your email first.');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        { redirectTo: window.location.origin }
      );
      if (error) throw error;

      setMessage(kh
        ? 'សូមពិនិត្យ Email ដើម្បីប្តូរពាក្យសម្ងាត់។'
        : 'Password reset instructions have been sent.');
      setMessageType('success');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const SocialIcon = ({ provider }) => {
    if (provider === 'google') {
      return <svg viewBox="0 0 48 48" width="22" height="22">
        <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5h6.6c3.9-3.6 6.1-8.8 6.1-14.9z"/>
        <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.1A20 20 0 0 0 24 44z"/>
        <path fill="#FBBC05" d="M12.6 27.8a12 12 0 0 1 0-7.6v-5.1H5.8a20 20 0 0 0 0 17.8l6.8-5.1z"/>
        <path fill="#EA4335" d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6 29.5 4 24 4A20 20 0 0 0 5.8 15.1l6.8 5.1C14.2 15.6 18.7 12 24 12z"/>
      </svg>;
    }

    if (provider === 'facebook') {
      return <svg viewBox="0 0 24 24" width="22" height="22">
        <path fill="#1877F2" d="M24 12a12 12 0 1 0-13.875 11.85v-8.39H7.08V12h3.045V9.36c0-3 1.79-4.66 4.52-4.66 1.31 0 2.68.23 2.68.23v2.95h-1.51c-1.49 0-1.95.92-1.95 1.87V12h3.32l-.53 3.46h-2.79v8.39A12 12 0 0 0 24 12z"/>
      </svg>;
    }

    return <svg viewBox="0 0 24 24" width="22" height="22">
      <path fill="#0A66C2" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.42v1.56h.05a3.75 3.75 0 0 1 3.37-1.85c3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0z"/>
    </svg>;
  };

  return (
    <div className="auth-overlay">
      <div className="auth-card">
        <div className="auth-logo">W</div>

        <h2>
          {mode === 'login'
            ? (kh ? 'សូមស្វាគមន៍មកវិញ' : 'Welcome Back')
            : mode === 'signup'
              ? (kh ? 'បង្កើតគណនីថ្មី' : 'Create Account')
              : (kh ? 'ប្តូរពាក្យសម្ងាត់' : 'Reset Password')}
        </h2>

        <p>{kh ? 'ចូលរួមជាមួយ WORKSPACE Cambodia' : 'Join WORKSPACE Cambodia'}</p>

        {mode !== 'forgot' && <>
          <button type="button" className="social-btn" disabled={loading} onClick={() => socialLogin('google')}>
            <SocialIcon provider="google" /> Continue with Google
          </button>
          <button type="button" className="social-btn" disabled={loading} onClick={() => socialLogin('facebook')}>
            <SocialIcon provider="facebook" /> Continue with Facebook
          </button>
          <button type="button" className="social-btn" disabled={loading} onClick={() => socialLogin('linkedin_oidc')}>
            <SocialIcon provider="linkedin" /> Continue with LinkedIn
          </button>
          <div className="auth-divider">OR</div>
        </>}

        <form onSubmit={mode === 'login' ? signIn : mode === 'signup' ? signUp : (e) => { e.preventDefault(); resetPassword(); }}>
          {mode === 'signup' && (
            <label><User size={18} />
              <input placeholder={kh ? 'ឈ្មោះពេញ' : 'Full Name'} value={name} onChange={e => setName(e.target.value)} required />
            </label>
          )}

          <label><Mail size={18} />
            <input type="email" placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)} required />
          </label>

          {mode !== 'forgot' && (
            <label><Lock size={18} />
              <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} minLength={6} required />
              <button type="button" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </label>
          )}

          {mode === 'login' && (
            <button type="button" className="forgot-btn" onClick={() => { setMode('forgot'); setMessage(''); }}>
              {kh ? 'ភ្លេចពាក្យសម្ងាត់?' : 'Forgot password?'}
            </button>
          )}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Send Reset Link'}
          </button>
        </form>

        {message && <div className={`auth-message ${messageType}`}>{message}</div>}

        <p className="auth-switch">
          {mode === 'forgot' ? (
            <button type="button" onClick={() => { setMode('login'); setMessage(''); }}>
              Back to Sign In
            </button>
          ) : (
            <>
              {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}
              <button type="button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setMessage(''); setPassword(''); }}>
                {mode === 'login' ? 'Sign Up' : 'Sign In'}
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
