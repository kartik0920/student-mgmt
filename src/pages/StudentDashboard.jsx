import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, Book, Edit2, CheckCircle, Save, X } from 'lucide-react';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [academicData, setAcademicData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Edit State
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, academicRes] = await Promise.all([
          supabase.from('users').select('*').eq('id', user.id).single(),
          supabase.from('students_data').select('*').eq('user_id', user.id).maybeSingle()
        ]);

        if (profileRes.data) {
          setProfile(profileRes.data);
          setEditName(profileRes.data.name || '');
        }
        if (academicRes.data) {
          setAcademicData(academicRes.data);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('users')
        .update({ name: editName })
        .eq('id', user.id);
      
      if (error) throw error;
      setProfile(prev => ({ ...prev, name: editName }));
      setIsEditing(false);
    } catch (err) {
      alert('Failed to update profile: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <nav className="bg-white shadow border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Book className="w-8 h-8 text-indigo-600 mr-2" />
              <h1 className="text-xl font-bold text-slate-800">Student Portal</h1>
            </div>
            <div className="flex items-center">
              <span className="text-sm text-slate-500 mr-4 font-medium hidden sm:block">
                Welcome, {profile?.name || user.email}
              </span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Profile Card */}
          <div className="col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden group hover:shadow-md transition-shadow">
              <div className="h-32 bg-gradient-to-r from-indigo-500 to-purple-600"></div>
              <div className="px-6 pb-6 relative">
                <div className="w-24 h-24 bg-white rounded-full p-2 absolute -top-12 shadow-lg group-hover:scale-105 transition-transform">
                  <div className="w-full h-full bg-slate-100 rounded-full flex flex-col items-center justify-center text-indigo-600">
                    <User className="w-10 h-10" />
                  </div>
                </div>
                
                <div className="pt-16 pb-4">
                  <div className="flex justify-between items-start mb-2">
                    <h2 className="text-2xl font-bold text-slate-900">Personal Info</h2>
                    {!isEditing && (
                      <button onClick={() => setIsEditing(true)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors">
                        <Edit2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {isEditing ? (
                    <div className="space-y-4 mt-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                        <input 
                          type="text" 
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={handleSaveProfile}
                          disabled={saving}
                          className="flex-1 flex justify-center items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium disabled:opacity-50 transition-colors"
                        >
                          {saving ? 'Saving...' : <><Save className="w-4 h-4 mr-1" /> Save</>}
                        </button>
                        <button 
                          onClick={() => { setIsEditing(false); setEditName(profile?.name || ''); }}
                          className="px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 font-medium transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <dl className="mt-4 space-y-4">
                      <div>
                        <dt className="text-sm font-medium text-slate-500">Full Name</dt>
                        <dd className="mt-1 text-md text-slate-900 font-medium bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">{profile?.name || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-slate-500">Email Address (Read Only)</dt>
                        <dd className="mt-1 text-md text-slate-900 font-medium bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">{profile?.email}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-slate-500">Role</dt>
                        <dd className="mt-1 inline-flex items-center px-3 py-1 rounded-full text-xs font-bold leading-5 bg-indigo-100 text-indigo-800 uppercase tracking-widest">
                          {profile?.role}
                        </dd>
                      </div>
                    </dl>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Academic Profile */}
          <div className="col-span-1 md:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 h-full flex flex-col">
              <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center">
                <CheckCircle className="w-6 h-6 text-indigo-500 mr-2" />
                Academic Overview
              </h2>

              {!academicData ? (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                  <Book className="w-12 h-12 mb-3 text-slate-300" />
                  <p>No academic records found.</p>
                  <p className="text-sm mt-1">Please contact your teacher.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 flex-1">
                  <div className="bg-gradient-to-br from-indigo-50 to-white border border-indigo-100 rounded-xl p-6 flex flex-col items-center justify-center shadow-sm">
                    <dt className="text-sm font-semibold text-indigo-600 uppercase tracking-wider mb-2">Current Status</dt>
                    <dd className={`mt-1 text-2xl font-bold ${academicData.status === 'Pass' ? 'text-green-600' : academicData.status === 'Fail' ? 'text-red-600' : 'text-indigo-900'}`}>
                      {academicData.status || 'Enrolled'}
                    </dd>
                  </div>
                  
                  <div className="bg-gradient-to-br from-purple-50 to-white border border-purple-100 rounded-xl p-6 flex flex-col items-center justify-center shadow-sm">
                    <dt className="text-sm font-semibold text-purple-600 uppercase tracking-wider mb-2">Grade</dt>
                    <dd className="mt-1 text-4xl font-extrabold text-purple-900">
                      {academicData.grade || '-'}
                    </dd>
                  </div>

                  <div className="bg-gradient-to-br from-emerald-50 to-white border border-emerald-100 rounded-xl p-6 flex flex-col items-center justify-center shadow-sm sm:col-span-2">
                    <dt className="text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-2 flex items-center">
                      Attendance Rate
                    </dt>
                    <dd className="w-full mt-4">
                      <div className="flex justify-between items-end mb-2">
                        <span className="text-4xl font-extrabold text-emerald-900">{academicData.attendance || 0}%</span>
                      </div>
                      <div className="w-full bg-emerald-200/50 rounded-full h-3">
                        <div 
                          className="bg-emerald-500 h-3 rounded-full transition-all duration-1000 ease-out" 
                          style={{ width: `${Math.min(100, Math.max(0, academicData.attendance || 0))}%` }}
                        ></div>
                      </div>
                    </dd>
                  </div>
                </div>
              )}
            </div>
          </div>
          
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
