import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { LogOut, Users, BookOpen, Edit, X, Save, Search, TrendingUp, CheckCircle, ChevronDown } from 'lucide-react';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Editing state
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ attendance: '', grade: '', status: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      // Fetch students_data and join with users table. 
      // Note: Requires RLS policy that allows teachers to SELECT from users table!
      const { data, error } = await supabase
        .from('students_data')
        .select(`
          *,
          users (name, email)
        `);

      if (error) throw error;
      setStudents(data || []);
    } catch (err) {
      console.error('Error fetching students:', err);
      alert('Error fetching students. Make sure RLS is configured correctly.');
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (student) => {
    setEditingId(student.id);
    setEditForm({
      attendance: student.attendance !== null ? student.attendance : '',
      grade: student.grade || '',
      status: student.status || ''
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditForm({ attendance: '', grade: '', status: '' });
  };

  const handleSave = async (studentId) => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('students_data')
        .update({
          attendance: editForm.attendance ? parseFloat(editForm.attendance) : null,
          grade: editForm.grade || null,
          status: editForm.status || 'Enrolled'
        })
        .eq('id', studentId);
      
      if (error) throw error;
      
      // Update local state
      setStudents(students.map(s => s.id === studentId ? { 
        ...s, 
        attendance: editForm.attendance ? parseFloat(editForm.attendance) : null,
        grade: editForm.grade || null,
        status: editForm.status || 'Enrolled'
      } : s));
      
      handleCancelEdit();
    } catch (err) {
      alert('Failed to save data: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const filteredStudents = students.filter(s => 
    s.users?.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.users?.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <nav className="bg-white shadow border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="bg-purple-100 p-2 rounded-lg mr-3">
                <BookOpen className="w-6 h-6 text-purple-600" />
              </div>
              <h1 className="text-xl font-bold text-slate-800 tracking-tight">Teacher Portal</h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-slate-600 bg-slate-100 px-3 py-1 rounded-full hidden sm:block">
                {user.email}
              </span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-slate-800 hover:bg-slate-900 transition-colors shadow-sm"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900 flex items-center">
              <Users className="w-8 h-8 mr-3 text-purple-600" />
              Student Roster
            </h2>
            <p className="mt-2 text-slate-500">Manage your students' academic records and track progress.</p>
          </div>
          
          <div className="relative max-w-md w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-full px-4 py-3 border border-slate-300 rounded-xl bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Student Information
                  </th>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Attendance (%)
                  </th>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Grade
                  </th>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                      <div className="flex flex-col items-center justify-center">
                        <Users className="w-12 h-12 text-slate-300 mb-3" />
                        <p className="text-lg font-medium text-slate-600">No students found</p>
                        <p className="text-sm">Try adjusting your search criteria or make sure students have registered.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => {
                    const isEditing = editingId === student.id;
                    
                    return (
                      <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-10 w-10 flex-shrink-0 bg-gradient-to-tr from-purple-100 to-indigo-100 rounded-full flex items-center justify-center">
                              <span className="text-purple-700 font-bold text-sm">
                                {student.users?.name ? student.users.name.charAt(0).toUpperCase() : 'S'}
                              </span>
                            </div>
                            <div className="ml-4 truncate max-w-[200px]">
                              <div className="text-sm font-medium text-slate-900 truncate">
                                {student.users?.name || 'Unknown User'}
                              </div>
                              <div className="text-sm text-slate-500 truncate">
                                {student.users?.email || 'No email available'}
                              </div>
                            </div>
                          </div>
                        </td>
                        
                        <td className="px-6 py-4 whitespace-nowrap">
                          {isEditing ? (
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={editForm.attendance}
                              onChange={(e) => setEditForm({...editForm, attendance: e.target.value})}
                              className="w-20 px-2 py-1 text-sm border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-purple-500"
                              placeholder="0-100"
                            />
                          ) : (
                            <div className="flex items-center">
                              <span className="text-sm font-semibold text-slate-700 mr-2">
                                {student.attendance !== null ? `${student.attendance}%` : '-'}
                              </span>
                              <div className="w-20 bg-slate-200 rounded-full h-1.5 mt-0.5">
                                <div 
                                  className={`h-1.5 rounded-full ${student.attendance >= 75 ? 'bg-green-500' : student.attendance >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`} 
                                  style={{ width: `${Math.min(100, Math.max(0, student.attendance || 0))}%` }}
                                ></div>
                              </div>
                            </div>
                          )}
                        </td>
                        
                        <td className="px-6 py-4 whitespace-nowrap">
                          {isEditing ? (
                            <input
                              type="text"
                              value={editForm.grade}
                              onChange={(e) => setEditForm({...editForm, grade: e.target.value})}
                              className="w-20 px-2 py-1 text-sm border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-purple-500"
                              placeholder="A, B, C..."
                              maxLength="5"
                            />
                          ) : (
                            <span className="text-sm font-bold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-md">
                              {student.grade || '-'}
                            </span>
                          )}
                        </td>
                        
                        <td className="px-6 py-4 whitespace-nowrap">
                          {isEditing ? (
                            <div className="relative">
                              <select
                                value={editForm.status}
                                onChange={(e) => setEditForm({...editForm, status: e.target.value})}
                                className="appearance-none w-32 px-3 py-1 text-sm border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-purple-500 pr-8 bg-white"
                              >
                                <option value="Enrolled">Enrolled</option>
                                <option value="Pass">Pass</option>
                                <option value="Fail">Fail</option>
                              </select>
                              <ChevronDown className="absolute right-2 top-1.5 w-4 h-4 text-slate-400 pointer-events-none" />
                            </div>
                          ) : (
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize border ${
                              student.status === 'Pass' ? 'bg-green-50 text-green-700 border-green-200' : 
                              student.status === 'Fail' ? 'bg-red-50 text-red-700 border-red-200' : 
                              'bg-purple-50 text-purple-700 border-purple-200'
                            }`}>
                              {student.status === 'Pass' && <TrendingUp className="w-3 h-3 mr-1" />}
                              {student.status === 'Fail' && <X className="w-3 h-3 mr-1" />}
                              {(!student.status || student.status === 'Enrolled') && <CheckCircle className="w-3 h-3 mr-1" />}
                              {student.status || 'Enrolled'}
                            </span>
                          )}
                        </td>
                        
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          {isEditing ? (
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleSave(student.id)}
                                disabled={saving}
                                className="text-white bg-green-600 hover:bg-green-700 p-1.5 rounded shadow-sm disabled:opacity-50 transition-colors"
                                title="Save"
                              >
                                <Save className="w-4 h-4" />
                              </button>
                              <button
                                onClick={handleCancelEdit}
                                disabled={saving}
                                className="text-slate-600 bg-white border border-slate-300 hover:bg-slate-50 p-1.5 rounded shadow-sm disabled:opacity-50 transition-colors"
                                title="Cancel"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => handleEditClick(student)}
                              className="text-purple-600 hover:text-purple-900 bg-purple-50 hover:bg-purple-100 p-2 rounded-lg transition-colors flex items-center justify-center ml-auto"
                              title="Edit Record"
                            >
                              <Edit className="w-4 h-4 mr-1 text-purple-500" />
                              <span>Edit</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default TeacherDashboard;
