import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getApiError } from "@/lib/api/client";
import { AuthLayout } from "../components/AuthLayout";
import { verifyEmailRequest } from "../api/auth.api";

type Status = "verifying" | "success" | "error";

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<Status>(token ? "verifying" : "error");
  const [message, setMessage] = useState<string | null>(null);
  const requested = useRef(false);

  useEffect(() => {
    if (!token || requested.current) return;
    requested.current = true;

    verifyEmailRequest({ token })
      .then(() => setStatus("success"))
      .catch((err) => {
        setMessage(getApiError(err)?.message ?? "This link may have expired.");
        setStatus("error");
      });
  }, [token]);

  if (status === "verifying") {
    return <AuthLayout title="Verifying your email…">{null}</AuthLayout>;
  }

  if (status === "success") {
    return (
      <AuthLayout title="Email verified" subtitle="Your account is fully confirmed.">
        <Link to="/" className="font-mono text-label uppercase text-gold hover:text-gold-hover">
          Continue to Atelier Noir
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Verification failed" subtitle={message ?? "This link is invalid or has expired."}>
      <Link to="/" className="font-mono text-label uppercase text-gold hover:text-gold-hover">
        Back to home
      </Link>
    </AuthLayout>
  );
}
