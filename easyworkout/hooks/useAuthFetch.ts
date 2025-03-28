import { useSession } from '@/components/auth/ctx';

// AI WAS USED IN THIS FILE BECAUSE THIS IS WAY TOO COMPLEX FOR ME TO UNDERSTAND
let refreshing = false;
let queue: ((token: string) => void)[] = [];

export function useAuthFetch() {
  const { session, refreshToken, refreshAuthToken } = useSession();

  const authFetch = async (input: RequestInfo, init?: RequestInit) => {
    let retries = 0;
    const maxRetries = 1;

    while (retries <= maxRetries) {
      const response = await fetch(input, {
        ...init,
        headers: {
          ...init?.headers,
          Authorization: `Bearer ${session}`,
        },
      });
      console.log('Response:', response);

      if (response.status !== 401) return response;

      if (!refreshing) {
        refreshing = true;
        try {
          const newToken = await refreshAuthToken();
          queue.forEach(resolve => resolve(newToken));
          queue = [];
        } catch (error) {
          queue = [];
          throw error;
        } finally {
          refreshing = false;
        }
      }

      const newToken = await new Promise<string>(resolve => queue.push(resolve));
      retries++;
      
      return fetch(input, {
        ...init,
        headers: {
          ...init?.headers,
          Authorization: `Bearer ${newToken}`,
        },
      });
    }

    throw new Error('Failed to refresh token');
  };

  return authFetch;
}