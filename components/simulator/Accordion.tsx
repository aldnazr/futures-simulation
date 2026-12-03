"use client";

import { m } from "motion/react";
import { useId, useState } from "react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { stateTransition } from "./motion/motion-tokens";

export type AccordionItem = {
  question: string;
  answer: ReactNode;
};

type AccordionProps = {
  items: ReadonlyArray<AccordionItem>;
  className?: string;
};

export function Accordion({ items, className }: AccordionProps) {
  const baseId = useId();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className={cn("border-y border-hairline", className)}>
      {items.map((item, index) => {
        const buttonId = `${baseId}-button-${index}`;
        const panelId = `${baseId}-panel-${index}`;
        const expanded = openIndex === index;

        return (
          <div key={item.question} className="border-b border-hairline last:border-b-0">
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setOpenIndex(expanded ? null : index)}
                className="flex min-h-11 w-full items-center justify-between gap-4 py-4 text-left text-[15px] font-semibold text-ink"
              >
                <span>{item.question}</span>
                <span
                  aria-hidden="true"
                  className="grid h-6 w-6 flex-none place-items-center text-ink-3"
                >
                  <m.svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    initial={false}
                    animate={{ rotate: expanded ? 180 : 0 }}
                    transition={stateTransition}
                    className="[transform-box:fill-box] [transform-origin:center]"
                  >
                    <path d="M3 5l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
                  </m.svg>
                </span>
              </button>
            </h3>
            <m.div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              initial={false}
              animate={{
                height: expanded ? "auto" : 0,
                opacity: expanded ? 1 : 0,
              }}
              transition={stateTransition}
              className="overflow-hidden"
            >
              <div className="pb-4 pr-8 text-sm leading-relaxed text-ink-3">
                {item.answer}
              </div>
            </m.div>
          </div>
        );
      })}
    </div>
  );
}
