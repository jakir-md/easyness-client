"use client";

import { getUserInfo } from "@/services/auth/getUserInfo";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export const AUTH_USER_QUERY_KEY = ["auth-user"];

export function useAuthUser() {
  const queryClient = useQueryClient();
  const pathname = usePathname();

  const { data, isPending } = useQuery({
    queryKey: AUTH_USER_QUERY_KEY,
    queryFn: () => getUserInfo(),
  });

  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: AUTH_USER_QUERY_KEY });
  }, [pathname, queryClient]);

  const userId = data?.user?.id;
  const previousUserId = useRef<string | undefined | null>(null);

  useEffect(() => {
    if (isPending) return;
    if (previousUserId.current !== null && previousUserId.current !== userId) {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    }
    previousUserId.current = userId;
  }, [userId, isPending, queryClient]);

  return {
    user: data?.user,
    isAuthenticated: data?.isAuthenticated ?? false,
    isPending,
  };
}
