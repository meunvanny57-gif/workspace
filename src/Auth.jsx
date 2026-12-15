import React, { useState } from ‘react’;
import { supabase } from ‘./supabase’;
import {
Mail,
Lock,
User,
Eye,
EyeOff,
ArrowLeft
} from ‘lucide-react’;

function SocialIcon({ provider }) {
if (provider === ‘google’) {
return (
);
}

if (provider === ‘facebook’) {
return (
);
}

return (
);
}

export default function Auth({ onLogin, lang = ‘en’ }) {
const [mode, setMode] = useState(‘login’);
const [email, setEmail] = useState(’’);
const [password, setPassword] = useState(’’);
const [name, setName] = useState(’’);
const [showPassword, setShowPassword] = useState(false);
const [loading, setLoading] = useState(false);
const [message, setMessage] = useState(’’);
const [messageType, setMessageType] = useState(‘error’);

const kh = lang === ‘km’;

const words = {
login: kh ? ‘ចូលគណនី’ : ‘Sign In’,
signup: kh ? ‘បង្កើតគណនី’ : ‘Create Account’,
email: kh ? ‘អាសយដ្ឋានអ៊ីមែល’ : ‘Email Address’,
password: kh ? ‘ពាក្យសម្ងាត់’ : ‘Password’,
name: kh ? ‘ឈ្មោះពេញ’ : ‘Full Name’,
forgot: kh ? ‘ភ្លេចពាក្យសម្ងាត់?’ : ‘Forgot password?’,
wait: kh ? ‘សូមរង់ចាំ…’ : ‘Please wait…’,
google: ‘Continue with Google’,
facebook: ‘Continue with Facebook’,
linkedin: ‘Continue with LinkedIn’,
or: kh ? ‘ឬ’ : ‘OR’,
noAccount: kh ? ‘មិនទាន់មានគណនីមែនទេ?’ : “Don’t have an account?”,
haveAccount: kh ? ‘មានគណនីរួចហើយ?’ : ‘Already have an account?’,
signUp: kh ? ‘ចុះឈ្មោះ’ : ‘Sign Up’,
back: kh ? ‘ត្រឡប់ទៅចូលគណនី’ : ‘Back to Sign In’,
welcome: kh ? ‘សូមស្វាគមន៍មកវិញ’ : ‘Welcome Back’,
create: kh ? ‘បង្កើតគណនីថ្មី’ : ‘Create Account’,
subtitle: kh ? ‘ចូលរួមជាមួយ WORKSPACE Cambodia’ : ‘Join WORKSPACE Cambodia’
};

const showMessage = (text, type = ‘error’) => {
setMessage(text);
setMessageType(type);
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
  showMessage(error.message || 'Login failed.');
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
    options: {
      data: {
        display_name: name.trim()
      }
    }
  });
  if (error) throw error;
  if (data.session) {
    onLogin?.(data.user);
  } else {
    showMessage(
      kh
        ? 'សូមពិនិត្យ Email ដើម្បីបញ្ជាក់គណនីរបស់អ្នក។'
        : 'Please check your email to confirm your account.',
      'success'
    );
  }
} catch (error) {
  showMessage(error.message || 'Registration failed.');
} finally {
  setLoading(false);
}

};

const socialLogin = async (provider) => {
if (loading) return;

setLoading(true);
setMessage('');
try {
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: window.location.origin
    }
  });
  if (error) throw error;
} catch (error) {
  showMessage(error.message || 'Social login failed.');
  setLoading(false);
}

};

const resetPassword = async () => {
if (!email.trim()) {
showMessage(
kh
? ‘សូមបញ្ចូល Email ជាមុនសិន។’
: ‘Please enter your email address first.’
);
return;
}

setLoading(true);
setMessage('');
try {
  const { error } = await supabase.auth.resetPasswordForEmail(
    email.trim(),
    {
      redirectTo: `${window.location.origin}/`
    }
  );
  if (error) throw error;
  showMessage(
    kh
      ? 'សូមពិនិត្យ Email ដើម្បីប្តូរពាក្យសម្ងាត់។'
      : 'Password reset instructions have been sent to your email.',
    'success'
  );
} catch (error) {
  showMessage(error.message || 'Password reset failed.');
} finally {
  setLoading(false);
}

};

return (
    <div className="auth-logo">W</div>
    <h2>
      {mode === 'login' ? words.welcome : words.create}
    </h2>
    <p>{words.subtitle}</p>
    {mode !== 'forgot' && (
      <>
        <button
          type="button"
          className="social-btn"
          disabled={loading}
          onClick={() => socialLogin('google')}
        >
          <SocialIcon provider="google" />
          <span>{words.google}</span>
        </button>
        <button
          type="button"
          className="social-btn"
          disabled={loading}
          onClick={() => socialLogin('facebook')}
        >
          <SocialIcon provider="facebook" />
          <span>{words.facebook}</span>
        </button>
        <button
          type="button"
          className="social-btn"
          disabled={loading}
          onClick={() => socialLogin('linkedin_oidc')}
        >
          <SocialIcon provider="linkedin" />
          <span>{words.linkedin}</span>
        </button>
        <div className="auth-divider">{words.or}</div>
      </>
    )}
    <form onSubmit={
      mode === 'login' ? signIn :
      mode === 'signup' ? signUp :
      (e) => { e.preventDefault(); resetPassword(); }
    }>
      {mode === 'signup' && (
        <label>
          <User size={18} />
          <input
            type="text"
            placeholder={words.name}
            value={name}
            onChange={e => setName(e.target.value)}
            autoComplete="name"
            required
          />
        </label>
      )}
      <label>
        <Mail size={18} />
        <input
          type="email"
          placeholder={words.email}
          value={email}
          onChange={e => setEmail(e.target.value)}
          autoComplete="email"
          required
        />
      </label>
      {mode !== 'forgot' && (
        <label>
          <Lock size={18} />
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder={words.password}
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            minLength={6}
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label="Toggle password visibility"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </label>
      )}
      {mode === 'login' && (
        <button
          type="button"
          className="forgot-btn"
          onClick={() => {
            setMode('forgot');
            setMessage('');
          }}
        >
          {words.forgot}
        </button>
      )}
      <button
        type="submit"
        className="auth-submit"
        disabled={loading}
      >
        {loading
          ? words.wait
          : mode === 'login'
            ? words.login
            : mode === 'signup'
              ? words.signup
              : (kh ? 'ផ្ញើតំណប្តូរពាក្យសម្ងាត់' : 'Send Reset Link')
        }
      </button>
    </form>
    {message && (
      <div className={`auth-message ${messageType}`}>
        {message}
      </div>
    )}
    {mode === 'forgot' ? (
      <p className="auth-switch">
        <button
          onClick={() => {
            setMode('login');
            setMessage('');
          }}
        >
          <ArrowLeft size={14} />
          {words.back}
        </button>
      </p>
    ) : (
      <p className="auth-switch">
        {mode === 'login' ? words.noAccount : words.haveAccount}
        <button
          onClick={() => {
            setMode(mode === 'login' ? 'signup' : 'login');
            setMessage('');
            setPassword('');
          }}
        >
          {mode === 'login' ? words.signUp : words.login}
        </button>
      </p>
    )}
  </div>
</div>

);
}
