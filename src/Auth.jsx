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

  const kh = lang === 'km';

  const signIn = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    setLoading(false);

    if (error) return setMessage(error.message);
    onLogin?.(data.user);
  };

  const signUp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: name }
      }
    });

    setLoading(false);

    if (error) return setMessage(error.message);

    if (data.session) {
      onLogin?.(data.user);
    } else {
      setMessage(
        kh
          ? 'សូមពិនិត្យ Email ដើម្បីបញ្ជាក់គណនីរបស់អ្នក។'
          : 'Please check your email to confirm your account.'
      );
    }
  };

  const socialLogin = async (provider) => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: window.location.origin
      }
    });

    if (error) setMessage(error.message);
  };

  return (
    <div className="auth-overlay">
      <div className="auth-card">
        <div className="auth-logo">W</div>

        <h2>
          {mode === 'login'
            ? (kh ? 'សូមស្វាគមន៍មកវិញ' : 'Welcome Back')
            : (kh ? 'បង្កើតគណនីថ្មី' : 'Create Account')}
        </h2>

        <p>
          {kh
            ? 'ចូលរួមជាមួយ WORKSPACE Cambodia'
            : 'Join WORKSPACE Cambodia'}
        </p>

        <button onClick={() => socialLogin('google')}>
          🔴 Continue with Google
        </button>

        <button onClick={() => socialLogin('facebook')}>
          🔵 Continue with Facebook
        </button>

        <button onClick={() => socialLogin('linkedin_oidc')}>
          🔷 Continue with LinkedIn
        </button>

        <div className="auth-divider">OR</div>

        <form onSubmit={mode === 'login' ? signIn : signUp}>
          {mode === 'signup' && (
            <label>
              <User size={17}/>
              <input
                placeholder={kh ? 'ឈ្មោះពេញ' : 'Full Name'}
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </label>
          )}

          <label>
            <Mail size={17}/>
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </label>

          <label>
            <Lock size={17}/>
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              minLength={6}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}
            </button>
          </label>

          <button className="auth-submit" disabled={loading}>
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
          </button>
        </form>

        {message && <div className="auth-message">{message}</div>}

        <p className="auth-switch">
          {mode === 'login'
            ? "Don't have an account?"
            : 'Already have an account?'}
          <button
            onClick={() => {
              setMode(mode === 'login' ? 'signup' : 'login');
              setMessage('');
            }}
          >
            {mode === 'login' ? 'Sign Up' : 'Sign In'}
          </button>
        </p>
      </div>
    </div>
  );
}
