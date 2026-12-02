import React, { useState } from 'react';
import { Eye, EyeOff, LogIn, Mail, UserPlus } from 'lucide-react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';

interface AuthFormProps {
  title?: string;
  subtitle?: string;
  onSuccess?: () => void;
}

type AuthMode = 'signin' | 'signup' | 'reset';

function mapFirebaseAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in Firebase Console. Enable it under Authentication → Sign-in method → Email/Password.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. Please check your credentials and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Please choose a stronger password (at least 6 characters).';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment before trying again.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before finishing.';
    default:
      return 'Could not complete sign-in. Please verify your details and try again.';
  }
}

const AuthForm: React.FC<AuthFormProps> = ({
  title = 'Sign In to ELDO CAKES',
  subtitle = 'Use your email and password or continue with Google.',
  onSuccess,
}) => {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    const cleanEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'reset') {
      setLoading(true);
      try {
        await sendPasswordResetEmail(auth, cleanEmail);
        setNotice(`Password reset link sent to ${cleanEmail}. Check your inbox.`);
      } catch (err) {
        setError(mapFirebaseAuthError(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'signup' && fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signin') {
        await signInWithEmailAndPassword(auth, cleanEmail, password);
        onSuccess?.();
      } else {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        await updateProfile(cred.user, { displayName: fullName.trim() });
        try {
          await sendEmailVerification(cred.user);
          setNotice('Account created! Please check your inbox to verify your email address.');
        } catch {
          // Verification email optional for customer checkout
        }
        onSuccess?.();
      }
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setNotice('');
    setLoading(true);
    try {
      await signInWithPopup(auth, googleAuthProvider);
      onSuccess?.();
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="text-center">
        <h2 className="font-display text-3xl text-[#E91E63] mb-1.5">{title}</h2>
        <p className="text-xs text-[#6D4C41]">{subtitle}</p>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/10">
        <button
          type="button"
          onClick={() => {
            setMode('signin');
            setError('');
            setNotice('');
          }}
          className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            mode === 'signin' ? 'bg-white text-[#E91E63] shadow-sm' : 'text-[#6D4C41] hover:text-[#3E2723]'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('signup');
            setError('');
            setNotice('');
          }}
          className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            mode === 'signup' ? 'bg-white text-[#E91E63] shadow-sm' : 'text-[#6D4C41] hover:text-[#3E2723]'
          }`}
        >
          Create Account
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('reset');
            setError('');
            setNotice('');
          }}
          className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            mode === 'reset' ? 'bg-white text-[#E91E63] shadow-sm' : 'text-[#6D4C41] hover:text-[#3E2723]'
          }`}
        >
          Reset Password
        </button>
      </div>

      <form onSubmit={handleEmailSubmit} className="space-y-3.5 text-left">
        {mode === 'signup' && (
          <div>
            <label htmlFor="auth-fullname" className="block text-xs font-medium text-[#3E2723] mb-1">
              Full Name
            </label>
            <input
              id="auth-fullname"
              type="text"
              required
              maxLength={80}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g., Purity Rotich"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-sm focus:outline-none focus:border-[#E91E63]"
            />
          </div>
        )}

        <div>
          <label htmlFor="auth-email" className="block text-xs font-medium text-[#3E2723] mb-1">
            Email Address
          </label>
          <input
            id="auth-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-sm focus:outline-none focus:border-[#E91E63]"
          />
        </div>

        {mode !== 'reset' && (
          <div>
            <label htmlFor="auth-password" className="block text-xs font-medium text-[#3E2723] mb-1">
              Password
            </label>
            <div className="relative">
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-sm focus:outline-none focus:border-[#E91E63]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6D4C41] hover:text-[#3E2723] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        )}

        {error && (
          <p className="text-xs font-medium text-[#C2185B] bg-[#FCE4EC] px-3.5 py-2.5 rounded-xl leading-relaxed">
            {error}
          </p>
        )}

        {notice && (
          <p className="text-xs font-medium text-[#1B5E20] bg-[#E0FBF4] px-3.5 py-2.5 rounded-xl leading-relaxed">
            {notice}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-gradient w-full py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
        >
          {mode === 'signin' && <Mail className="w-4 h-4" />}
          {mode === 'signup' && <UserPlus className="w-4 h-4" />}
          <span>
            {loading
              ? 'Please wait...'
              : mode === 'signin'
              ? 'Sign In with Email'
              : mode === 'signup'
              ? 'Create Account'
              : 'Send Reset Link'}
          </span>
        </button>
      </form>

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-[#3E2723]/10" />
        <span className="shrink mx-3 text-[11px] text-[#6D4C41]">or</span>
        <div className="flex-grow border-t border-[#3E2723]/10" />
      </div>

      <button
        type="button"
        disabled={loading}
        onClick={handleGoogleSignIn}
        className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-[#3E2723] bg-white border border-[#3E2723]/15 hover:border-[#E91E63] hover:text-[#E91E63] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
      >
        <LogIn className="w-4 h-4" />
        <span>Continue with Google</span>
      </button>
    </div>
  );
};

export default AuthForm;
