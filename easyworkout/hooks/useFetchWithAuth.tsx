import { useSession } from "@/components/auth/ctx";

// roughly taken from https://www.youtube.com/watch?v=hbvnsse4xGI
// used AI to adapt the code to work with the our app's session context because this is way too complex to figure out
let refreshing = false;
let queue: ((token: string) => void)[] = [];

export async function useFetchWithAuth(input: RequestInfo, init?: RequestInit) {
  const { session, refreshToken, refreshAuthToken } = useSession();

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

    if (response.status !== 401) return response;

    // Handle token refresh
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

    // Wait for refresh to complete
    const newToken = await new Promise<string>((resolve) => {
      queue.push(resolve);
    });

    // Retry with new token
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
}