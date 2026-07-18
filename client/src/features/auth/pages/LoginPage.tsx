import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getApiError } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { FloatingInput } from "@/components/ui/floating-input";
import { AuthLayout } from "../components/AuthLayout";
import { loginRequest } from "../api/auth.api";
import { useAuthStore } from "../store/authStore";
import { loginFormSchema, type LoginFormValues } from "../validation/auth.schemas";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setSession = useAuthStore((s) => s.setSession);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginFormSchema) });

  const redirectTo = (location.state as { from?: string } | null)?.from ?? "/";

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const { user, accessToken } = await loginRequest(values);
      setSession(user, accessToken);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const apiError = getApiError(err);
      setFormError(apiError?.message ?? "Something went wrong. Please try again.");
    }
  });

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to your Atelier Noir account."
      footer={
        <>
          New here?{" "}
          <Link to="/register" className="text-gold hover:text-gold-hover">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-6">
        <FloatingInput label="Email" type="email" error={errors.email?.message} {...register("email")} />
        <FloatingInput label="Password" type="password" error={errors.password?.message} {...register("password")} />
        <div className="text-right">
          <Link to="/forgot-password" className="text-body-sm text-ink-muted hover:text-gold">
            Forgot password?
          </Link>
        </div>
        {formError && <p className="text-body-sm text-danger">{formError}</p>}
        <Button type="submit" variant="gold" size="full" disabled={isSubmitting}>
          {isSubmitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </AuthLayout>
  );
}
