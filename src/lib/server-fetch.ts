import { getNewAccessToken } from "@/services/auth/auth.service";
import { getCookie } from "@/services/auth/tokenHandlers";
import { cookies } from "next/headers";

const BACKEND_API_URL =
  process.env.NEXT_PUBLIC_BASE_API_URL || "http://localhost:5000/api/v1";

const serverFetchHelper = async (
  endpoint: string,
  options: RequestInit,
): Promise<Response> => {
  const { headers, ...restOptions } = options;

  if (endpoint !== "/auth/refresh-token") {
    await getNewAccessToken();
  }

  const accessToken = await getCookie("accessToken");

  let cookieHeader = "";
  try {
    const cookieStore = await cookies();
    cookieHeader = cookieStore.toString();
  } catch {
    // Executed outside a request context
  }

  if (accessToken && !cookieHeader.includes(`accessToken=${accessToken}`)) {
    cookieHeader = cookieHeader
      ? `${cookieHeader}; accessToken=${accessToken}`
      : `accessToken=${accessToken}`;
  }

  return fetch(`${BACKEND_API_URL}${endpoint}`, {
    credentials: "include",
    headers: {
      ...(cookieHeader ? { Cookie: cookieHeader } : {}),
      ...headers,
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    ...restOptions,
  });
};

export const serverFetch = {
  get: async (endpoint: string, options: RequestInit = {}): Promise<Response> =>
    serverFetchHelper(endpoint, { ...options, method: "GET" }),

  post: async (endpoint: string, options: RequestInit = {}): Promise<Response> =>
    serverFetchHelper(endpoint, { ...options, method: "POST" }),

  put: async (endpoint: string, options: RequestInit = {}): Promise<Response> =>
    serverFetchHelper(endpoint, { ...options, method: "PUT" }),

  patch: async (endpoint: string, options: RequestInit = {}): Promise<Response> =>
    serverFetchHelper(endpoint, { ...options, method: "PATCH" }),

  delete: async (endpoint: string, options: RequestInit = {}): Promise<Response> =>
    serverFetchHelper(endpoint, { ...options, method: "DELETE" }),
};

export const publicServerFetch = {
  get: async (endpoint: string, options: RequestInit = {}): Promise<Response> =>
    fetch(`${BACKEND_API_URL}${endpoint}`, { ...options, method: "GET" }),
};
