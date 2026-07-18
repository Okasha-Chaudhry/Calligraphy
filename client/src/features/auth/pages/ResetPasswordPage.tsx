import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getApiError } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { FloatingInput } from "@/components/ui/floating-input";
import { AuthLayout } from "../components/AuthLayout";
import { resetPasswordRequest } from "../api/auth.api";
import { resetPasswordFormSchema, type ResetPasswordFormValues } from "../validation/auth.schemas";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({ resolver: zodResolver(resetPasswordFormSchema) });

  if (!token) {
    return (
      <AuthLayout title="Invalid link" subtitle="This password reset link is missing its token.">
        <Link to="/forgot-password" className="font-mono text-label uppercase text-gold hover:text-gold-hover">
          Request a new link
        </Link>
      </AuthLayout>
    );
  }

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await resetPasswordRequest({ token, password: values.password });
      navigate("/login", { replace: true, state: { from: "/" } });
    } catch (err) {
      const apiError = getApiError(err);
      setFormError(apiError?.message ?? "This link may have expired. Please request a new one.");
    }
  });

  return (
    <AuthLayout title="Choose a new password" subtitle="Make it at least 8 characters, with a letter and a number.">
      <form onSubmit={onSubmit} noValidate className="space-y-6">
        <FloatingInput label="New password" type="password" error={errors.password?.message} {...register("password")} />
        <FloatingInput
          label="Confirm new password"
          type="password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
        {formError && <p className="text-body-sm text-danger">{formError}</p>}
        <Button type="submit" variant="gold" size="full" disabled={isSubmitting}>
          {isSubmitting ? "Updating…" : "Update password"}
        </Button>
      </form>
    </AuthLayout>
  );
}
