import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const fetchRoleAndSetUser = async (currentUser) => {
      if (!currentUser) {
        if (mounted) {
          setUser(null);
          setRole(null);
          setLoading(false);
        }
        return;
      }

      try {
        const { data, error } = await supabase
          .from('users')
          .select('role')
          .eq('id', currentUser.id)
          .single();
          
        if (mounted) {
          setUser(currentUser);
          if (error) {
            console.error('Failed to fetch from profile, falling back to metadata.');
            setRole(currentUser.user_metadata?.role || 'student');
          } else {
            setRole(data.role);
          }
          setLoading(false);
        }
      } catch (err) {
        if (mounted) {
          setUser(currentUser);
          setRole(currentUser.user_metadata?.role || 'student');
          setLoading(false);
        }
      }
    };

    const initSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      fetchRoleAndSetUser(session?.user);
    };

    initSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      fetchRoleAndSetUser(session?.user);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, role, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
