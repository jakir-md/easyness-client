"use client";

import { googleLoginUser } from "@/services/auth/loginUser";
import { CredentialResponse, GoogleLogin } from "@react-oauth/google";
import { useState } from "react";
import { toast } from "sonner";

interface GoogleLoginButtonProps {
  redirect?: string;
}

export default function GoogleLoginButton({
  redirect,
}: GoogleLoginButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleSuccess = async (credentialResponse: CredentialResponse) => {
    const idToken = credentialResponse.credential;
    if (!idToken) {
      toast.error("Google sign-in did not return a credential");
      return;
    }

    setLoading(true);
    try {
      const res = await googleLoginUser(idToken, redirect || null);
      if (res && !res.success) {
        toast.error(res.message || "Google sign-in failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`flex w-full justify-center overflow-x-auto ${
        loading ? "pointer-events-none opacity-65" : ""
      }`}
    >
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={() => toast.error("Google sign-in failed or was cancelled")}
        useOneTap
        theme="outline"
        shape="pill"
        size="large"
        width="280"
      />
    </div>
  );
}
