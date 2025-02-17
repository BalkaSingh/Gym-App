// from https://docs.expo.dev/router/reference/authentication/
import { useContext, createContext, type PropsWithChildren } from 'react';
import { useStorageState } from '@/hooks/useStorageState';

type LoginFormData = {
  username: string;
  password: string;
}

type User = {
  username: string;
}

type AuthContextData = {
  signIn: (data: LoginFormData) => Promise<void>;
  // register: (data: LoginFormData) => Promise<void>;
  signOut: () => Promise<void>;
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
          const response = await fetch("http://10.0.2.2:8080/auth/login", {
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
          
          setSession(json.token);
        },
        signOut: async () => {
          setSession(null);
        },
        session,
        isLoading,
      }}>
      {children}
    </AuthContext.Provider>
  );
}
