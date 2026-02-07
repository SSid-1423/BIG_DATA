import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface AdminContextType {
  isAdmin: boolean;
  isLoading: boolean;
  adminId: string | null;
  adminUsername: string | null;
  sessionToken: string | null;
  login: (id: string, username: string, token: string) => void;
  logout: () => Promise<void>;
  verifySession: () => Promise<boolean>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const AdminProvider = ({ children }: { children: ReactNode }) => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [adminId, setAdminId] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState<string | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);

  // Verify session with server
  const verifySession = useCallback(async (): Promise<boolean> => {
    const storedToken = sessionStorage.getItem('adminSessionToken');
    
    if (!storedToken) {
      setIsAdmin(false);
      setIsLoading(false);
      return false;
    }

    try {
      const { data, error } = await supabase.functions.invoke('admin-auth', {
        body: { action: 'verify', sessionToken: storedToken }
      });

      if (error || !data?.success) {
        // Invalid session - clear storage
        sessionStorage.removeItem('adminId');
        sessionStorage.removeItem('adminUsername');
        sessionStorage.removeItem('adminSessionToken');
        setIsAdmin(false);
        setAdminId(null);
        setAdminUsername(null);
        setSessionToken(null);
        setIsLoading(false);
        return false;
      }

      // Valid session
      setIsAdmin(true);
      setAdminId(data.admin.id);
      setAdminUsername(data.admin.username);
      setSessionToken(storedToken);
      setIsLoading(false);
      return true;
    } catch (err) {
      console.error('Session verification error:', err);
      setIsAdmin(false);
      setIsLoading(false);
      return false;
    }
  }, []);

  useEffect(() => {
    // Verify session on mount
    verifySession();
  }, [verifySession]);

  const login = (id: string, username: string, token: string) => {
    setIsAdmin(true);
    setAdminId(id);
    setAdminUsername(username);
    setSessionToken(token);
    sessionStorage.setItem('adminId', id);
    sessionStorage.setItem('adminUsername', username);
    sessionStorage.setItem('adminSessionToken', token);
  };

  const logout = async () => {
    // Invalidate session on server
    if (sessionToken) {
      try {
        await supabase.functions.invoke('admin-auth', {
          body: { action: 'logout', sessionToken }
        });
      } catch (err) {
        console.error('Logout error:', err);
      }
    }

    setIsAdmin(false);
    setAdminId(null);
    setAdminUsername(null);
    setSessionToken(null);
    sessionStorage.removeItem('adminId');
    sessionStorage.removeItem('adminUsername');
    sessionStorage.removeItem('adminSessionToken');
  };

  return (
    <AdminContext.Provider value={{ 
      isAdmin, 
      isLoading, 
      adminId, 
      adminUsername, 
      sessionToken, 
      login, 
      logout, 
      verifySession 
    }}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};
