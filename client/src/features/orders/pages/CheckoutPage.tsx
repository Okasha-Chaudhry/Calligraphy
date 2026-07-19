import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getApiError } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { FloatingInput } from "@/components/ui/floating-input";
import { formatMoney } from "@/lib/money";
import { Reveal } from "@/components/motion/Reveal";
import { useDocumentTitle } from "@/lib/useDocumentTitle";
import { useAuthStore } from "@/features/auth/store/authStore";
import { useCartStore } from "@/features/cart/store/cartStore";
import { useValidatedCart } from "@/features/cart/hooks/useValidatedCart";
import { validateCoupon, type CouponApplication } from "@/features/coupons/api/coupons.api";
import { createOrder, type Order } from "../api/orders.api";
import { createPaymentIntent } from "../api/payments.api";
import { AddressFields } from "../components/AddressFields";
import { StripePaymentStep } from "../components/StripePaymentStep";
import { checkoutFormSchema, type CheckoutFormValues } from "../validation/checkout.schemas";

export default function CheckoutPage() {
  useDocumentTitle("Checkout");
  const navigate = useNavigate();
  const status = useAuthStore((s) => s.status);
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clear);
  const { data: cart, isLoading: cartLoading } = useValidatedCart();

  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<CouponApplication | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponChecking, setCouponChecking] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<Order | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: { useDifferentBilling: false },
  });

  const useDifferentBilling = watch("useDifferentBilling");

  if (items.length === 0 && !orderPlaced) {
    return <Navigate to="/cart" replace />;
  }

  async function handleApplyCoupon() {
    setCouponError(null);
    if (!couponInput.trim()) return;
    setCouponChecking(true);
    try {
      const result = await validateCoupon(
        couponInput.trim(),
        items.map(({ productId, quantity, selectedOptions }) => ({ productId, quantity, selectedOptions }))
      );
      setCoupon(result);
    } catch (err) {
      setCoupon(null);
      setCouponError(getApiError(err)?.message ?? "Couldn't apply this coupon.");
    } finally {
      setCouponChecking(false);
    }
  }

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);

    if (status !== "authenticated" && !values.guestEmail) {
      setError("guestEmail", { message: "Email is required for guest checkout" });
      return;
    }

    try {
      const order = await createOrder({
        items: items.map(({ productId, quantity, selectedOptions }) => ({ productId, quantity, selectedOptions })),
        shippingAddress: values.shippingAddress,
        billingAddress: values.useDifferentBilling ? (values.billingAddress as typeof values.shippingAddress) : values.shippingAddress,
        couponCode: coupon?.code,
        guestEmail: status === "authenticated" ? undefined : values.guestEmail || undefined,
        customerNote: values.customerNote || undefined,
      });
      setOrderPlaced(true);
      const { clientSecret: secret } = await createPaymentIntent(order._id);
      setPendingOrder(order);
      setClientSecret(secret);
    } catch (err) {
      setSubmitError(getApiError(err)?.message ?? "Something went wrong placing your order. Please try again.");
    }
  });

  function handlePaymentSuccess() {
    clearCart();
    navigate("/order-confirmation", { replace: true, state: { order: pendingOrder } });
  }

  if (pendingOrder && clientSecret) {
    return (
      <main className="container py-section-y-mobile lg:py-section-y-desktop">
        <h1 className="font-display text-display-2 text-ink">Checkout</h1>
        <div className="mt-10">
          <StripePaymentStep clientSecret={clientSecret} order={pendingOrder} onSuccess={handlePaymentSuccess} />
        </div>
      </main>
    );
  }

  return (
    <main className="container py-section-y-mobile lg:py-section-y-desktop">
      <h1 className="font-display text-display-2 text-ink">Checkout</h1>

      <form onSubmit={onSubmit} noValidate className="mt-10 grid gap-12 lg:grid-cols-3">
        <div className="space-y-10 lg:col-span-2">
          {status !== "authenticated" && (
            <Reveal as="section">
              <h2 className="font-display text-heading-2 text-ink">Contact</h2>
              <div className="mt-4">
                <FloatingInput
                  label="Email"
                  type="email"
                  error={errors.guestEmail?.message}
                  {...register("guestEmail")}
                />
              </div>
            </Reveal>
          )}

          <Reveal as="section" delay={0.08}>
            <h2 className="font-display text-heading-2 text-ink">Shipping address</h2>
            <div className="mt-4">
              <AddressFields register={register} errors={errors.shippingAddress} prefix="shippingAddress" />
            </div>
          </Reveal>

          <Reveal as="section" delay={0.16}>
            <label className="flex items-center gap-2 text-body-sm text-ink-muted">
              <input type="checkbox" className="h-4 w-4 rounded border-border-strong" {...register("useDifferentBilling")} />
              Use a different billing address
            </label>
            {useDifferentBilling && (
              <div className="mt-4">
                <AddressFields register={register} errors={errors.billingAddress} prefix="billingAddress" />
              </div>
            )}
          </Reveal>

          <Reveal as="section" delay={0.24}>
            <label className="block font-mono text-label uppercase text-ink-muted" htmlFor="customerNote">
              Order note (optional)
            </label>
            <textarea
              id="customerNote"
              rows={3}
              className="mt-2 w-full rounded border border-border-strong bg-canvas px-4 py-3 text-body text-ink outline-none focus:border-gold"
              {...register("customerNote")}
            />
          </Reveal>
        </div>

        <Reveal delay={0.1} className="rounded-lg bg-surface p-8 shadow-xs lg:col-span-1">
          <h2 className="font-display text-heading-2 text-ink">Order summary</h2>

          <div className="mt-4 space-y-2 text-body-sm text-ink-muted">
            {cart?.items.map((item) => (
              <div key={`${item.productId}:${JSON.stringify(item.selectedOptions)}`} className="flex justify-between gap-4">
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span className="font-mono text-ink">{formatMoney(item.subtotal)}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 flex gap-2">
            <input
              type="text"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="Coupon code"
              className="flex-1 rounded border border-border-strong bg-canvas px-3 py-2 text-body-sm uppercase text-ink outline-none focus:border-gold"
            />
            <Button type="button" variant="outline" size="sm" disabled={couponChecking} onClick={handleApplyCoupon}>
              Apply
            </Button>
          </div>
          {couponError && <p className="mt-2 text-body-sm text-danger">{couponError}</p>}
          {coupon && <p className="mt-2 text-body-sm text-success">{coupon.code} applied</p>}

          <div className="mt-6 space-y-2 border-t border-border pt-4">
            <div className="flex justify-between text-body text-ink-muted">
              <span>Subtotal</span>
              <span className="font-mono text-ink">{formatMoney(cart?.subtotal ?? 0)}</span>
            </div>
            {coupon && (
              <div className="flex justify-between text-body text-success">
                <span>Discount</span>
                <span className="font-mono">-{formatMoney(coupon.discount)}</span>
              </div>
            )}
            <p className="text-body-sm text-ink-faint">Shipping and tax are calculated when your order is placed.</p>
          </div>

          {submitError && <p className="mt-4 text-body-sm text-danger">{submitError}</p>}

          <Button
            type="submit"
            variant="gold"
            size="full"
            className="mt-6"
            disabled={isSubmitting || cartLoading || !cart?.isValid}
          >
            {isSubmitting ? "Placing order…" : "Place order"}
          </Button>
        </Reveal>
      </form>
    </main>
  );
}
