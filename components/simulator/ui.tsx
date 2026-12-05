"use client";

import { AnimatePresence, m } from "motion/react";
import { useId } from "react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Tone } from "@/lib/sim/types";
import {
  press,
  pressTransition,
  stateTransition,
  thumbTransition,
  tickerMotion,
  tickerTransition,
} from "./motion/motion-tokens";

type SectionVariant = "stack" | "split" | "compact";

type SectionProps = {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  index?: string;
  variant?: SectionVariant;
  className?: string;
};

export function Section({
  title,
  description,
  children,
  index,
  variant = "stack",
  className,
}: SectionProps) {
  const heading = (
    <div className={cn(variant === "split" && "lg:sticky lg:top-6")}>
      {index ? <PriceTape index={index} /> : null}
      <h2 className="text-title text-ink">{title}</h2>
      {description ? (
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-ink-3">
          {description}
        </p>
      ) : null}
    </div>
  );

  if (variant === "split") {
    return (
      <section
        className={cn(
          "mt-12 border-t border-hairline pt-10 md:mt-16 md:pt-12",
          className,
        )}
      >
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.6fr)] lg:gap-12">
          {heading}
          <div className="min-w-0">{children}</div>
        </div>
      </section>
    );
  }

  return (
    <section
      className={cn(
        "mt-12 border-t border-hairline pt-10 md:mt-16 md:pt-12",
        className,
      )}
    >
      {heading}
      <div className={cn(variant === "compact" ? "mt-5" : "mt-6")}>
        {children}
      </div>
    </section>
  );
}

export function PriceTape({ index }: { index: string }) {
  return (
    <div
      aria-hidden="true"
      className="mb-3 flex items-center gap-2 font-mono text-[11px] font-medium tabular-nums text-ink-3"
    >
      <span>{index}</span>
      <span className="h-px flex-1 bg-hairline-strong/50" />
      <span className="h-2.5 w-px bg-link" />
    </div>
  );
}

type LabelProps = {
  htmlFor?: string;
  children: ReactNode;
  className?: string;
};

export function Label({ htmlFor, children, className }: LabelProps) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn("block text-xs font-semibold text-ink-3", className)}
    >
      {children}
    </label>
  );
}

type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger"
  | "long"
  | "short";
type ButtonSize = "sm" | "md" | "lg";

type ButtonProps = Omit<ComponentProps<typeof m.button>, "children"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children?: ReactNode;
};

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-primary text-on-primary hover:bg-ink-2",
  secondary:
    "border border-hairline-strong bg-surface-soft text-ink hover:border-link",
  ghost: "text-ink-3 hover:text-ink",
  danger: "border border-error/55 bg-error/10 text-error hover:bg-error/20",
  long: "bg-success text-canvas hover:bg-success-deep",
  short: "bg-error text-canvas hover:bg-error-deep",
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: "min-h-11 px-3 text-sm",
  md: "min-h-11 px-4 text-sm",
  lg: "min-h-12 px-5 text-base",
};

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
  children,
  disabled,
  type = "button",
  ...props
}: ButtonProps) {
  const tappable = !disabled && variant !== "secondary" && variant !== "ghost";

  return (
    <m.button
      {...props}
      type={type}
      disabled={disabled}
      whileTap={tappable ? press : undefined}
      transition={pressTransition}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:opacity-50",
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        fullWidth && "w-full",
        className,
      )}
    >
      {children}
    </m.button>
  );
}

type IconButtonProps = Omit<ComponentProps<typeof m.button>, "children"> & {
  label: string;
  children: ReactNode;
};

export function IconButton({
  label,
  children,
  className,
  disabled,
  ...props
}: IconButtonProps) {
  return (
    <m.button
      {...props}
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      whileTap={disabled ? undefined : press}
      transition={pressTransition}
      className={cn(
        "inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-hairline-strong bg-surface-soft text-ink transition-colors hover:border-link disabled:opacity-50",
        className,
      )}
    >
      {children}
    </m.button>
  );
}

type StatusProps = {
  tone: Tone | "warning";
  children: ReactNode;
  className?: string;
};

export function Status({ tone, children, className }: StatusProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold",
        tone === "positive" && "bg-success/12 text-success",
        tone === "negative" && "bg-error/12 text-error",
        tone === "warning" && "bg-warning-soft text-warning-deep",
        tone === "neutral" && "bg-surface-3 text-ink-2",
        className,
      )}
    >
      {children}
    </span>
  );
}

type SegmentOption<T extends string | number> = {
  value: T;
  label: string;
  tone?: Tone;
};

type SegmentedControlProps<T extends string | number> = {
  label: string;
  value: T;
  options: ReadonlyArray<SegmentOption<T>>;
  onChange: (value: T) => void;
  disabled?: boolean;
  className?: string;
};

export function SegmentedControl<T extends string | number>({
  label,
  value,
  options,
  onChange,
  disabled = false,
  className,
}: SegmentedControlProps<T>) {
  const id = useId();

  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "relative inline-flex items-center gap-0.5 rounded-lg bg-surface-3 p-1",
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        const tone = option.tone ?? "neutral";

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative min-h-11 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors disabled:opacity-50",
              active ? "text-canvas" : "text-ink-3 hover:text-ink",
            )}
          >
            {active ? (
              <m.span
                aria-hidden="true"
                layoutId={`segmented-thumb-${id}`}
                initial={false}
                transition={thumbTransition}
                className={cn(
                  "absolute inset-0 rounded-lg",
                  tone === "positive" && "bg-success",
                  tone === "negative" && "bg-error",
                  tone === "neutral" && "bg-link",
                )}
              />
            ) : null}
            <span className="relative z-10">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

type TickerValueProps = {
  value: string;
  className?: string;
  srLabel?: string;
};

export function TickerValue({ value, className, srLabel }: TickerValueProps) {
  return (
    <span className={cn("relative inline-block whitespace-nowrap", className)}>
      {srLabel ? <span className="sr-only">{srLabel}</span> : null}
      <AnimatePresence mode="popLayout" initial={false}>
        <m.span
          key={value}
          aria-hidden={srLabel ? "true" : undefined}
          initial={tickerMotion.initial}
          animate={tickerMotion.animate}
          exit={tickerMotion.exit}
          transition={tickerTransition}
          className="inline-block tabular-nums"
        >
          {value}
        </m.span>
      </AnimatePresence>
    </span>
  );
}

type LedgerRowProps = {
  label: ReactNode;
  value: ReactNode;
  valueClassName?: string;
  tone?: Tone;
  className?: string;
};

export function LedgerRow({
  label,
  value,
  valueClassName,
  tone = "neutral",
  className,
}: LedgerRowProps) {
  return (
    <div
      className={cn(
        "flex items-baseline justify-between gap-3 border-b border-hairline py-1.5 text-[13px] last:border-b-0",
        className,
      )}
    >
      <span className="text-ink-3">{label}</span>
      <b
        className={cn(
          "text-right font-mono font-semibold tabular-nums text-ink",
          tone === "positive" && "text-success",
          tone === "negative" && "text-error",
          valueClassName,
        )}
      >
        {value}
      </b>
    </div>
  );
}

type MetricProps = {
  label: string;
  value: ReactNode;
  note?: ReactNode;
  tone?: Tone;
  className?: string;
};

export function Metric({
  label,
  value,
  note,
  tone = "neutral",
  className,
}: MetricProps) {
  return (
    <div className={cn("min-w-0", className)}>
      <div className="text-xs font-semibold text-ink-3">{label}</div>
      <div
        className={cn(
          "mt-1 wrap-break-word font-mono text-lg font-bold leading-tight tabular-nums text-ink",
          tone === "positive" && "text-success",
          tone === "negative" && "text-error",
        )}
      >
        {value}
      </div>
      {note ? (
        <p className="mt-1 text-[11.5px] leading-snug text-ink-3">{note}</p>
      ) : null}
    </div>
  );
}

type AnimatedPanelProps = {
  show: boolean;
  children: ReactNode;
  className?: string;
};

export function AnimatedPanel({
  show,
  children,
  className,
}: AnimatedPanelProps) {
  return (
    <AnimatePresence initial={false}>
      {show ? (
        <m.div
          initial={{ opacity: 0, y: 8, height: 0 }}
          animate={{ opacity: 1, y: 0, height: "auto" }}
          exit={{ opacity: 0, y: 8, height: 0 }}
          transition={stateTransition}
          className={cn("overflow-hidden", className)}
        >
          {children}
        </m.div>
      ) : null}
    </AnimatePresence>
  );
}
