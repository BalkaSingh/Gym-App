// from https://docs.expo.dev/router/reference/authentication/
import { useContext, createContext, type PropsWithChildren, useMemo, useCallback } from 'react';
import { useStorageState } from '@/hooks/useStorageState';
import { API_HOST } from '@/api.config';
import { User } from '@/types/Types';

type LoginFormData = {
  username: string;
  password: string;
}

// This is the context that will be used to provide the authentication data to the app
type AuthContextData = {
  signIn: (data: LoginFormData) => Promise<void>;
  register: (data: LoginFormData) => Promise<void>;
  signOut: () => Promise<void>;
  getEmailCode: (email: string, username: string) => Promise<void>
  verifyEmailCode: (email: string, code: string) => Promise<void>
  sendPasswordResetEmail: (email: string) => Promise<void>
  // the session is the access token
  session?: string | null;
  refreshToken?: string | null;
  refreshAuthToken: () => Promise<string>;
  user: User | null;
  updateUser: (updates: Partial<User>) => void;
  isLoading: boolean;
};

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

// This hook can be used to access the user info.
export function useSession() {
  const value = useContext(AuthContext);
  if (process.env.NODE_ENV !== 'production') {
    if (!value) {
      throw new Error('useSession must be wrapped in a <SessionProvider />');
    }
  }

  return value;
}

// This will be used to wrap the app and provide the authentication data to the app
export function SessionProvider({ children }: PropsWithChildren) {
  const [[isLoading, session], setSession] = useStorageState('session');
  const [[refreshTokenLoading, refreshToken], setRefreshToken] = useStorageState('refreshToken');
  const [[userIsLoading, storedUser], setStoredUser] = useStorageState('user');

  // FROM https://docs.expo.dev/router/docs/guides/authentication/
  // Parse stored user JSON
  const user = useMemo(() => 
    storedUser ? JSON.parse(storedUser) : null, 
    [storedUser]
  );
  
  // Function to update partial user data
  const updateUser = useCallback((updates: Partial<User>) => {
    if (!user) return;
    const updatedUser = { ...user, ...updates };
    setStoredUser(JSON.stringify(updatedUser));

    console.log('name of favorite workouts:', user.favoriteWorkouts.map((w) => w.name));
  }, [user, setStoredUser]);

  // Adapted from https://www.youtube.com/watch?v=xjMP0hspNLE&t=3662s
  // Function that will be used to refresh the access token when the app is focused
  const refreshAuthToken = async () => {
    console.log('Refreshing auth token...');
    if (!refreshToken) {
      console.log('No refresh token available');
      throw new Error('No refresh token available');
    }
    
    const response = await fetch(`${API_HOST}/api/auth/refresh`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json' 
      },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      setSession(null);
      setRefreshToken(null);
      throw new Error('Session expired');
    }

    console.log('Response status:', response.status);
    console.log('boy set');
    const json = await response.json();
    const newAccessToken = json.newAccessToken;
    const newRefreshToken = json.newRefreshToken;

    setSession(newAccessToken);
    setRefreshToken(newRefreshToken);
    return newAccessToken;
  };
  
  return (
    <AuthContext.Provider
      value={{
        signIn: async (data: LoginFormData) => {
          // Perform sign-in logic here
          const response = await fetch(`${API_HOST}/api/auth/signin`, {
            method: "POST",
            body: JSON.stringify(data),
            headers: {
              "Content-type": "application/json"
            }
          });
          const json = await response.json();
          if (response.status === 500) {
            throw new Error("Server error");
          }
          if (response.status !== 200) {
            throw new Error("Invalid credentials (username or password)");
          }
          
          setStoredUser(JSON.stringify(json.data.user));
          setSession(json.accessToken);
          setRefreshToken(json.refreshToken);
        },
        register: async (data: LoginFormData) => {
          const response = await fetch(`${API_HOST}/api/auth/register`, {
            method: "POST",
            body: JSON.stringify(data),
            headers: {
              "Content-type": "application/json"
            }
          });
          const json = await response.json();
          if (response.status === 500) {
            throw new Error("Server error");
          }
          if (response.status !== 201) {
            throw new Error(json.message);
          }

          setStoredUser(JSON.stringify(json.data.user));
          setSession(json.accessToken);
          setRefreshToken(json.refreshToken);
        },
        signOut: async () => {
          await fetch(`${API_HOST}/api/auth/logout`, {
            method: "GET",
            headers: {
              "Content-type": "application/json"
            }
          });
          
          setStoredUser(null);
          setSession(null);
          setRefreshToken(null);
        },
        getEmailCode: async (email: string, username: string) => {
          const response = await fetch(`${API_HOST}/api/auth/generate-email-verification-code`, {
            method: "POST",
            headers: {
              "Content-type": "application/json"
            },
            body: JSON.stringify({email: email, username: username})
          });
          if (!response.ok) {
            throw new Error((await response.json()).message);
          }          
        },
        verifyEmailCode: async (email: string, code: string) => {
          const response = await fetch(`${API_HOST}/api/auth/verify-email-verification-code`, {
            method: "POST",
            headers: {
              "Content-type": "application/json"
            },
            body: JSON.stringify({email: email, code: code})
          });
          if (!response.ok) {
            throw new Error((await response.json()).message);
          } 
        },
        sendPasswordResetEmail: async (email: string) => {
          const response = await fetch(`${API_HOST}/api/auth/reset-password-email`, {
            method: "POST",
            headers: {
              "Content-type": "application/json"
            },
            body: JSON.stringify({ email: email })
          })
          if (!response.ok) {
            throw new Error((await response.json()).message);
          }
        },
        session,
        refreshToken,
        refreshAuthToken,
        user,
        updateUser,
        isLoading,
      }}>
      {children}
    </AuthContext.Provider>
  );
}
