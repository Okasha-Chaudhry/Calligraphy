import { forwardRef, useId, useState, type InputHTMLAttributes } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { EASE_PREMIUM } from "@/lib/motion";

export interface FloatingInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "placeholder"> {
  label: string;
  error?: string;
}

/**
 * Underline-style input with a label that floats from placeholder position to the
 * `label` type style on focus/filled — per docs/DESIGN_SYSTEM.md §6. Uncontrolled by
 * design (no `value` plumbing) so it works directly with react-hook-form's `register()`.
 */
export const FloatingInput = forwardRef<HTMLInputElement, FloatingInputProps>(
  ({ label, error, className, id, onFocus, onBlur, onChange, defaultValue, value, ...rest }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const [focused, setFocused] = useState(false);
    // Covers both the uncontrolled register() case (defaultValue) and a controlled
    // pre-filled field (value) — e.g. an edit form showing existing data — so the label
    // floats correctly on first render either way, not just after the first keystroke.
    const [hasValue, setHasValue] = useState(Boolean(defaultValue) || Boolean(value));
    const floated = focused || hasValue;

    return (
      <div className="w-full">
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            defaultValue={defaultValue}
            value={value}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
            onChange={(e) => {
              setHasValue(e.target.value.length > 0);
              onChange?.(e);
            }}
            className={cn(
              "peer w-full border-0 border-b bg-transparent pb-2 pt-5 font-sans text-body text-ink outline-none transition-colors duration-fast ease-premium",
              error ? "border-danger" : focused ? "border-gold" : "border-border-strong",
              className
            )}
            {...rest}
          />
          <motion.label
            htmlFor={inputId}
            initial={false}
            animate={floated ? { y: 0, scale: 0.82 } : { y: 22, scale: 1 }}
            transition={{ duration: 0.22, ease: EASE_PREMIUM }}
            style={{ originX: 0 }}
            className={cn(
              "pointer-events-none absolute left-0 top-0 font-mono uppercase tracking-[0.12em]",
              error ? "text-danger" : focused ? "text-gold" : "text-ink-faint"
            )}
          >
            {label}
          </motion.label>
        </div>
        {error && <p className="mt-1.5 text-body-sm text-danger">{error}</p>}
      </div>
    );
  }
);
FloatingInput.displayName = "FloatingInput";
