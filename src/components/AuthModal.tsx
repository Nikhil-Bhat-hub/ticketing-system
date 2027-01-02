import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Mail, User, X } from 'lucide-react';

export interface TixoraUser {
  name: string;
  email: string;
  joinedAt: string;
}

interface AuthModalProps {
  onClose: () => void;
  onLogin: (user: TixoraUser) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ onClose, onLogin }) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }
    if (mode === 'signup' && name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    const displayName =
      mode === 'signup' ? name.trim() : cleanEmail.split('@')[0].replace(/[._-]/g, ' ');
    onLogin({
      name: displayName.replace(/\b\w/g, (c) => c.toUpperCase()),
      email: cleanEmail,
      joinedAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        onClick={(e) => e.stopPropagation()}
        className="glass-panel rounded-3xl max-w-sm w-full p-6 relative"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="font-display font-bold text-xl text-white mb-0.5">
          {mode === 'signin' ? 'Sign in to Tixora' : 'Create Tixora Account'}
        </div>
        <p className="text-xs text-white/55 mb-5">
          Save your alerts, passes, and preferred seats across your session.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'signup' && (
            <div className="relative">
              <User className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-white/8 border border-white/14 text-sm text-white placeholder:text-white/40 outline-none focus:border-sky-400/70"
              />
            </div>
          )}

          <div className="relative">
            <Mail className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              autoFocus
              className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-white/8 border border-white/14 text-sm text-white placeholder:text-white/40 outline-none focus:border-sky-400/70"
            />
          </div>

          <div className="relative">
            <Lock className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-white/8 border border-white/14 text-sm text-white placeholder:text-white/40 outline-none focus:border-sky-400/70"
            />
          </div>

          {error && <p className="text-[11px] text-rose-300">{error}</p>}

          <button
            type="submit"
            className="btn-electric w-full h-11 rounded-xl text-sm font-semibold text-white cursor-pointer"
          >
            {mode === 'signin' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-white/10 text-center space-y-2">
          <button
            onClick={() => {
              setMode(mode === 'signin' ? 'signup' : 'signin');
              setError('');
            }}
            className="text-xs text-sky-300 hover:text-sky-200 cursor-pointer"
          >
            {mode === 'signin'
              ? 'New to Tixora? Create an account'
              : 'Already have an account? Sign in'}
          </button>
          <p className="text-[10px] text-white/40 leading-snug">
            Account state is persisted locally in your browser (demo auth — no external backend required).
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};
