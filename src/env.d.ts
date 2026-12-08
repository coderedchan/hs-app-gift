declare const __MOTION_AVAILABLE__: boolean
declare module 'framer-motion' {
  export const motion: {main: import('react').ComponentType<import('react').HTMLAttributes<HTMLElement> & {initial?:object;animate?:object;transition?:object}>}
}
