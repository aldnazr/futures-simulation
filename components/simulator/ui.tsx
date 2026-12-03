import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Tone } from "@/lib/sim/types";

type SectionProps = {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function Section({
  title,
  description,
  children,
  className,
}: SectionProps) {
  return (
    <section className={cn("mt-8", className)}>
      <h2 className="text-title text-ink">{title}</h2>
      {description ? (
        <p className="mt-1.5 mb-3.5 max-w-3xl text-base text-ink-3">
          {description}
        </p>
      ) : null}
      {children}
    </section>
  );
}

type StatRowProps = {
  label: ReactNode;
  value: ReactNode;
  valueClassName?: string;
  className?: string;
};

export function StatRow({
  label,
  value,
  valueClassName,
  className,
}: StatRowProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 py-[3.5px] text-[13.5px] text-ink-3",
        className,
      )}
    >
      <span>{label}</span>
      <b
        className={cn(
          "font-mono font-bold tabular-nums text-ink",
          valueClassName,
        )}
      >
        {value}
      </b>
    </div>
  );
}

type MetricCardProps = {
  label: string;
  value: ReactNode;
  note?: ReactNode;
  tone?: Tone | "danger";
};

export function MetricCard({
  label,
  value,
  note,
  tone = "neutral",
}: MetricCardProps) {
  return (
    <div className="rounded-card bg-surface-2 p-3.5">
      <span className="block text-xs font-semibold text-ink-3">{label}</span>
      <b
        className={cn(
          "mt-0.5 block break-words font-mono text-base leading-tight text-ink",
          tone === "positive" && "text-success",
          tone === "negative" && "text-error",
          tone === "danger" && "text-error",
        )}
      >
        {value}
      </b>
      {note ? (
        <small className="mt-0.5 block text-[11.5px] leading-snug text-ink-3">
          {note}
        </small>
      ) : null}
    </div>
  );
}

type TagProps = {
  tone: Tone;
  children: ReactNode;
};

export function Tag({ tone, children }: TagProps) {
  return (
    <span
      className={cn(
        "inline-block rounded-full px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide",
        tone === "positive" && "bg-success/15 text-success",
        tone === "negative" && "bg-error/15 text-error",
        tone === "neutral" && "bg-surface-3 text-ink-2",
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
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-[10px] bg-surface-3 p-1",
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
              "min-h-8 rounded-lg px-3 py-1.5 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
              active && tone === "neutral" && "bg-link text-canvas",
              active && tone === "positive" && "bg-success text-canvas",
              active && tone === "negative" && "bg-error text-canvas",
              !active && "text-ink-3 hover:text-ink",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
