// lib/motion.ts — shared motion tokens calibrated to DESIGN.md §6 and BUILD-PLAN.md §5

export const easings = {
  move: "cubic-bezier(0.22, 1, 0.36, 1)",
  entrance: "cubic-bezier(0.16, 1, 0.3, 1)",
  wipe: "cubic-bezier(0.76, 0, 0.24, 1)",
  soft: "cubic-bezier(0.33, 1, 0.68, 1)",
  smooth: "cubic-bezier(0.22, 1, 0.36, 1)",
  snappy: "linear(0, 0.009, 0.035 2.1%, 0.141 4.4%, 0.723 12.9%, 0.938 17%, 1.017 20%, 1.041 22.8%, 1.031 26.9%, 1.002 35.1%, 0.996 42.3%, 1)",
  bouncy: "linear(0, 0.004, 0.016 1.5%, 0.065 3.1%, 0.241 6.4%, 0.858 14%, 1.087 18.6%, 1.139 21.8%, 1.095 25.9%, 0.998 33.4%, 0.977 38%, 1.001 48%, 1)",
} as const;

export const durations = {
  hoverIn: 0.09,
  hoverOut: 0.14,
  quick: 0.16,
  standard: 0.22,
  calm: 0.32,
  slow: 0.42,
  reveal: 0.7,
  plate: 1.5,
  scene: 1.2,
  ambient: 2.4,
} as const;
