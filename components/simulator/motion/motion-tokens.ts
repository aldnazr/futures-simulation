import type { Transition } from "motion/react";

export const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export const tickerTransition: Transition = {
  duration: 0.18,
  ease: EASE_OUT,
};

export const stateTransition: Transition = {
  duration: 0.22,
  ease: EASE_OUT,
};

export const thumbTransition: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 32,
};

export const meterTransition: Transition = {
  type: "spring",
  stiffness: 180,
  damping: 26,
};

export const pressTransition: Transition = { duration: 0.12, ease: EASE_OUT };

export const press = { scale: 0.98 };

export const tickerMotion = {
  initial: { y: 6, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  exit: { y: -6, opacity: 0 },
};
