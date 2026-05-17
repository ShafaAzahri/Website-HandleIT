'use client'

/**
 * AnimatedSection — viewport-triggered entrance animation.
 *
 * Elements fade in and slide up when they enter the viewport. Animation
 * replays every time the element re-enters (for a lively feel while
 * scrolling up and down).
 *
 * Respects `prefers-reduced-motion`: elements render immediately in their
 * final state with no animation.
 *
 * Enhanced with better timing and smoother animations inspired by modern websites.
 */

import { motion, useReducedMotion } from 'framer-motion'

interface AnimatedSectionProps {
  children: React.ReactNode
  /** Optional delay in milliseconds before the animation starts. Default: 0. */
  delay?: number
  /** Additional CSS classes for layout customisation. */
  className?: string
  /** Animation variant: 'slideUp' | 'slideLeft' | 'slideRight' | 'scale' | 'fade'. Default: 'slideUp'. */
  variant?: 'slideUp' | 'slideLeft' | 'slideRight' | 'scale' | 'fade'
}

const variants = {
  slideUp: {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
  },
  slideLeft: {
    initial: { opacity: 0, x: 60 },
    animate: { opacity: 1, x: 0 },
  },
  slideRight: {
    initial: { opacity: 0, x: -60 },
    animate: { opacity: 1, x: 0 },
  },
  scale: {
    initial: { opacity: 0, scale: 0.8 },
    animate: { opacity: 1, scale: 1 },
  },
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
  },
}

export default function AnimatedSection({
  children,
  delay = 0,
  className,
  variant = 'slideUp',
}: AnimatedSectionProps) {
  const prefersReducedMotion = useReducedMotion()

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>
  }

  const selectedVariant = variants[variant]

  return (
    <motion.div
      className={className}
      initial={selectedVariant.initial}
      whileInView={selectedVariant.animate}
      viewport={{ 
        once: true, 
        amount: 0.1, 
        margin: '-80px 0px -80px 0px' 
      }}
      transition={{
        duration: 0.6,
        delay: delay / 1000,
        ease: [0.21, 0.47, 0.32, 0.98], // Custom easing for smoother feel
        type: 'spring',
        damping: 25,
        stiffness: 120,
      }}
    >
      {children}
    </motion.div>
  )
}
