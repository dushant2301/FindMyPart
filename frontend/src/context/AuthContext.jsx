import { useCallback, useEffect, useState } from 'react';
import {
  fetchAuthSession,
  loginAccount,
  logoutAccount,
  registerAccount,
  updateBusinessProfile,
  updateCurrentUser,
} from '../services/api';
import { AuthContext } from './authContextObject';

export function AuthProvider({ children }) {
  const [localUser, setLocalUser] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const [sessionExpired, setSessionExpired] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetchAuthSession()
      .then((data) => {
        if (cancelled) return;
        setLocalUser(data.user || null);
        setAuthError('');
        setSessionExpired(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setLocalUser(null);
        if (err.status === 401) {
          setAuthError('');
        } else {
          setAuthError(err.message || 'Unable to verify session with FindMyPart backend.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoaded(true);
          setAuthLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const refreshProfile = useCallback(() => {
    setAuthLoading(true);
    setAuthError('');
    setReloadTick((t) => t + 1);
  }, []);

  const login = async (credentials) => {
    const data = await loginAccount(credentials);
    setLocalUser(data.user);
    setAuthError('');
    setSessionExpired(false);
    return data;
  };

  const register = async (payload) => {
    const data = await registerAccount(payload);
    setLocalUser(data.user);
    setAuthError('');
    setSessionExpired(false);
    return data;
  };

  const signOut = async () => {
    try {
      await logoutAccount();
    } finally {
      setLocalUser(null);
      setAuthError('');
      setSessionExpired(false);
    }
  };

  const saveUserProfile = async (payload) => {
    const data = await updateCurrentUser(payload);
    setLocalUser(data.user);
    return data;
  };

  const saveBusinessProfile = async (payload) => {
    const data = await updateBusinessProfile(payload);
    if (data.user) {
      setLocalUser(data.user);
    }
    return data;
  };

  const permissions = localUser?.permissions || {
    role: localUser?.role || null,
    account_type: localUser?.role || null,
    can_buy: Boolean(localUser?.can_buy),
    can_sell: Boolean(localUser?.can_sell),
    allowed_views: ['dashboard', 'catalogue', 'profile'],
  };

  return (
    <AuthContext.Provider
      value={{
        isLoaded,
        isSignedIn: Boolean(localUser),
        localUser,
        permissions,
        authLoading,
        authError,
        sessionExpired,
        refreshProfile,
        login,
        register,
        signOut,
        saveUserProfile,
        saveBusinessProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
