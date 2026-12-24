"use server";

import { serverFetch } from "@/lib/server-fetch";
import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { clearAuthCookies } from "./tokenHandlers";

export const logoutUser = async () => {
  try {
    await serverFetch.post("/auth/logout");
  } catch {
    // Always clear cookies locally even if backend is unreachable
  }

  await clearAuthCookies();
  revalidateTag("user-info", { expire: 0 });
  redirect("/");
};
