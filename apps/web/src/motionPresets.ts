import {
  fadeVisible,
  slideVisibleOnceBottom,
  slideVisibleOnceRight,
  type MotionVariants,
} from '@vueuse/motion'

const TWEEN_200 = { duration: 200, ease: 'easeOut' } as const

function withTweenDuration(variants: MotionVariants<string>): MotionVariants<string> {
  const next = structuredClone(variants)
  for (const key of ['enter', 'visible', 'visibleOnce'] as const) {
    const variant = next[key]
    if (!variant || typeof variant !== 'object') continue
    variant.transition = { ...variant.transition, ...TWEEN_200 }
  }
  return next
}

export const rangerMotionDirectives = {
  'fade-visible': withTweenDuration(fadeVisible),
  'slide-visible-once-bottom': withTweenDuration(slideVisibleOnceBottom),
  'slide-visible-once-right': withTweenDuration(slideVisibleOnceRight),
}
