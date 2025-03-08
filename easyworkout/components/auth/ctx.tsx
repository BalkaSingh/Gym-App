// from https://docs.expo.dev/router/reference/authentication/
import { useContext, createContext, type PropsWithChildren } from 'react';
import { setStorageItemAsync, useStorageState } from '@/hooks/useStorageState';
import { API_HOST } from '@/api.config';

type LoginFormData = {
  username: string;
  password: string;
}

// This might be used in the future so I'm keeping it here.
// type User = {
//   username: string;
// }

type AuthContextData = {
  signIn: (data: LoginFormData) => Promise<void>;
  register: (data: LoginFormData) => Promise<void>;
  signOut: () => Promise<void>;
  getEmailCode: (email: string, username: string) => Promise<void>
  verifyEmailCode: (email: string, code: string) => Promise<void>
  sendPasswordResetEmail: (email: string) => Promise<void>
  session?: string | null;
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

export function SessionProvider({ children }: PropsWithChildren) {
  const [[isLoading, session], setSession] = useStorageState('session');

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
          // setSuccess("Successfully logged in user");
          if (response.status === 500) {
            throw new Error("Server error");
          }
          if (response.status !== 200) {
            throw new Error("Invalid credentials (username or password)");
          }
          console.log(json);
          
          await setStorageItemAsync('username', json.data.user.username);
          await setStorageItemAsync('profilePic', json.data.user.profilePic);
          setSession(json.token);
        },
        register: async (data: LoginFormData) => {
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

          setStorageItemAsync('username', json.data.user.username);
          setStorageItemAsync('profilePic', json.data.user.profilePic);
          setSession(json.token);
        },
        signOut: async () => {
          await fetch(`${API_HOST}/auth/logout`, {
            method: "GET",
            headers: {
              "Content-type": "application/json"
            }
          });
          
          setStorageItemAsync('username', null);
          setStorageItemAsync('profilePic', null);
          setSession(null);
        },
        getEmailCode: async (email: string, username: string) => {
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
        isLoading,
      }}>
      {children}
    </AuthContext.Provider>
  );
}
