import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getApiError } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { FloatingInput } from "@/components/ui/floating-input";
import { AuthLayout } from "../components/AuthLayout";
import { forgotPasswordRequest } from "../api/auth.api";
import { forgotPasswordFormSchema, type ForgotPasswordFormValues } from "../validation/auth.schemas";

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({ resolver: zodResolver(forgotPasswordFormSchema) });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await forgotPasswordRequest(values);
      setSent(true);
    } catch (err) {
      const apiError = getApiError(err);
      setFormError(apiError?.message ?? "Something went wrong. Please try again.");
    }
  });

  if (sent) {
    return (
      <AuthLayout title="Check your email" subtitle="If that email is registered, a reset link is on its way.">
        <Link to="/login" className="font-mono text-label uppercase text-gold hover:text-gold-hover">
          Back to sign in
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your email and we'll send you a reset link."
      footer={
        <Link to="/login" className="text-gold hover:text-gold-hover">
          Back to sign in
        </Link>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-6">
        <FloatingInput label="Email" type="email" error={errors.email?.message} {...register("email")} />
        {formError && <p className="text-body-sm text-danger">{formError}</p>}
        <Button type="submit" variant="gold" size="full" disabled={isSubmitting}>
          {isSubmitting ? "Sending…" : "Send reset link"}
        </Button>
      </form>
    </AuthLayout>
  );
}
