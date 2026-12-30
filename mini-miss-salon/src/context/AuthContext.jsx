import { useEffect, useState, useMemo } from 'react';
import {
  subscribeToAuth,
  signInWithEmail,
  signUpWithEmail,
  signInWithGoogle,
  signInDemoAdmin,
  signInDemoParent,
  logoutUser,
} from '../services/authService';
import { getRuntimeMode } from '../services/firebase';
import { AuthContext } from './authContext';

const AuthProvider = ({ children }) => {
  const [state, setState] = useState({
    user: null,
    isAdmin: false,
    loading: true,
  });

  useEffect(() => {
    const unsub = subscribeToAuth(({ user, isAdmin }) => {
      setState({ user, isAdmin, loading: false });
    });
    return () => unsub();
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      envMode: getRuntimeMode(),
      signInWithEmail,
      signUpWithEmail,
      signInWithGoogle,
      signInDemoAdmin,
      signInDemoParent,
      logout: logoutUser,
    }),
    [state],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
