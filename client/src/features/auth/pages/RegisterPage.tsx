import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getApiError } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { FloatingInput } from "@/components/ui/floating-input";
import { AuthLayout } from "../components/AuthLayout";
import { registerRequest } from "../api/auth.api";
import { useAuthStore } from "../store/authStore";
import { registerFormSchema, type RegisterFormValues } from "../validation/auth.schemas";

export default function RegisterPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerFormSchema) });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const { user, accessToken } = await registerRequest(values);
      setSession(user, accessToken);
      navigate("/", { replace: true });
    } catch (err) {
      const apiError = getApiError(err);
      if (apiError?.details) {
        for (const detail of apiError.details) {
          setError(detail.field as keyof RegisterFormValues, { message: detail.message });
        }
      }
      setFormError(apiError?.message ?? "Something went wrong. Please try again.");
    }
  });

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join Atelier Noir to track orders and save your favorites."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="text-gold hover:text-gold-hover">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <FloatingInput label="First name" error={errors.firstName?.message} {...register("firstName")} />
          <FloatingInput label="Last name" error={errors.lastName?.message} {...register("lastName")} />
        </div>
        <FloatingInput label="Email" type="email" error={errors.email?.message} {...register("email")} />
        <FloatingInput label="Password" type="password" error={errors.password?.message} {...register("password")} />
        <FloatingInput
          label="Confirm password"
          type="password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
        <label className="flex items-center gap-2 text-body-sm text-ink-muted">
          <input type="checkbox" className="h-4 w-4 rounded border-border-strong" {...register("newsletterOptIn")} />
          Send me news about new pieces and collections
        </label>
        {formError && <p className="text-body-sm text-danger">{formError}</p>}
        <Button type="submit" variant="gold" size="full" disabled={isSubmitting}>
          {isSubmitting ? "Creating account…" : "Create account"}
        </Button>
      </form>
    </AuthLayout>
  );
}
