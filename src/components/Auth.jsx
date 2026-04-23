import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { BookOpen, User, Lock, Mail, Loader2 } from 'lucide-react';

const Auth = () => {
  const { user, role } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [selectedRole, setSelectedRole] = useState('student'); // 'student' or 'teacher'

  if (user && role) {
    return <Navigate to={role === 'teacher' ? '/teacher-dashboard' : '/student-dashboard'} replace />;
  }

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name,
              role: selectedRole
            }
          }
        });
        if (error) throw error;
        // Optionally suggest checking email for confirmation if required by Supabase settings
        alert("Registration successful! You are now logging in.");
      }
    } catch (err) {
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 px-4">
      <div className="max-w-md w-full bg-white/10 backdrop-blur-lg border border-white/20 shadow-2xl rounded-3xl overflow-hidden text-slate-100 transition-all">
        {/* Header */}
        <div className="p-8 text-center pb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 mb-4 shadow-lg shadow-indigo-500/30">
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight font-sans">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="mt-2 text-sm text-slate-300">
            {isLogin ? 'Access your portal' : 'Join the learning platform'}
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex px-8 mb-6">
          <div className="flex w-full bg-black/20 rounded-xl p-1 relative">
            <button
              type="button"
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all duration-300 z-10 ${isLogin ? 'text-white' : 'text-slate-400 hover:text-white'}`}
              onClick={() => { setIsLogin(true); setError(''); }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all duration-300 z-10 ${!isLogin ? 'text-white' : 'text-slate-400 hover:text-white'}`}
              onClick={() => { setIsLogin(false); setError(''); }}
            >
              Sign Up
            </button>
            <div 
              className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white/20 rounded-lg shadow transition-transform duration-300 ease-in-out`}
              style={{ transform: isLogin ? 'translateX(0)' : 'translateX(calc(100% + 4px))' }}
            />
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleAuth} className="px-8 pb-8 space-y-5">
          {error && (
            <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200 text-sm flex items-center">
              <span className="shrink-0">⚠️</span>
              <span className="ml-2">{error}</span>
            </div>
          )}

          {!isLogin && (
            <div className="space-y-4">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-10 w-full px-4 py-3 bg-black/20 border border-white/10 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                  placeholder="Full Name"
                />
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setSelectedRole('student')}
                  className={`flex-1 py-3 text-sm font-semibold rounded-xl border transition-all duration-300 ${selectedRole === 'student' ? 'bg-indigo-600/50 border-indigo-400 text-white' : 'bg-black/20 border-white/10 text-slate-400 hover:bg-black/30'}`}
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRole('teacher')}
                  className={`flex-1 py-3 text-sm font-semibold rounded-xl border transition-all duration-300 ${selectedRole === 'teacher' ? 'bg-purple-600/50 border-purple-400 text-white' : 'bg-black/20 border-white/10 text-slate-400 hover:bg-black/30'}`}
                >
                  Teacher
                </button>
              </div>
            </div>
          )}

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Mail className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10 w-full px-4 py-3 bg-black/20 border border-white/10 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
              placeholder="Email address"
            />
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10 w-full px-4 py-3 bg-black/20 border border-white/10 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
              placeholder="Password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-slate-900 transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
          >
            {loading && <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" />}
            {isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Auth;
