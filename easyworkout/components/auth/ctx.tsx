// from https://docs.expo.dev/router/reference/authentication/
import { useContext, createContext, type PropsWithChildren, useMemo, useCallback } from 'react';
import { setStorageItemAsync, useStorageState } from '@/hooks/useStorageState';
import { API_HOST } from '@/api.config';
import { User } from '@/types/Types';
import { set } from 'react-hook-form';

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
  session?: string | null;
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
  }, [user, setStoredUser]);
  
  return (
    <AuthContext.Provider
      value={{
        signIn: async (data: LoginFormData) => {
          // Perform sign-in logic here
          const response = await fetch(`${API_HOST}/auth/signin`, {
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
          setSession(json.token);
        },
        register: async (data: LoginFormData) => {
          // Perform registration logic here
          const response = await fetch(`${API_HOST}/auth/register`, {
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
          setSession(json.token);
        },
        signOut: async () => {
          // Perform sign-out logic here
          await fetch(`${API_HOST}/auth/logout`, {
            method: "GET",
            headers: {
              "Content-type": "application/json"
            }
          });
          
          setStoredUser(null);
          setSession(null);
        },
        getEmailCode: async (email: string, username: string) => {
          // Perform email code generation logic here
          const response = await fetch(`${API_HOST}/auth/generate-email-verification-code`, {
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
          // Perform email code verification logic here
          const response = await fetch(`${API_HOST}/auth/verify-email-verification-code`, {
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
          // Perform password reset email sending logic here
          const response = await fetch(`${API_HOST}/auth/reset-password-email`, {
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
        user,
        updateUser,
        isLoading,
      }}>
      {children}
    </AuthContext.Provider>
  );
}
