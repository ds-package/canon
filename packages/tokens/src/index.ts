/**
 * Canon Design System tokens
 *
 * import { tokens } from '@canon/tokens'
 * import '@canon/tokens/css'
 * import preset from '@canon/tokens/tailwind'
 */

export const cssVar = (name: string): string => `var(--${name})`

const chromaticScale = (name: string) => ({
  50: cssVar(`color-${name}-50`),
  100: cssVar(`color-${name}-100`),
  200: cssVar(`color-${name}-200`),
  300: cssVar(`color-${name}-300`),
  400: cssVar(`color-${name}-400`),
  500: cssVar(`color-${name}-500`),
  600: cssVar(`color-${name}-600`),
  700: cssVar(`color-${name}-700`),
  800: cssVar(`color-${name}-800`),
  900: cssVar(`color-${name}-900`),
  950: cssVar(`color-${name}-950`),
  1000: cssVar(`color-${name}-1000`),
  alpha100: cssVar(`color-${name}-alpha-100`),
  alpha200: cssVar(`color-${name}-alpha-200`),
  alpha300: cssVar(`color-${name}-alpha-300`),
})

const alphaScale = (name: string) => ({
  50: cssVar(`color-${name}-50`),
  100: cssVar(`color-${name}-100`),
  200: cssVar(`color-${name}-200`),
  300: cssVar(`color-${name}-300`),
  400: cssVar(`color-${name}-400`),
  500: cssVar(`color-${name}-500`),
  600: cssVar(`color-${name}-600`),
  700: cssVar(`color-${name}-700`),
  800: cssVar(`color-${name}-800`),
  900: cssVar(`color-${name}-900`),
})

const semanticStatus = (name: string) => ({
  low: cssVar(`semantic-status-${name}-low`),
  default: cssVar(`semantic-status-${name}-default`),
  emphasis: cssVar(`semantic-status-${name}-emphasis`),
})

const brandScale = () => ({
  50: cssVar('brand-50'),
  100: cssVar('brand-100'),
  200: cssVar('brand-200'),
  300: cssVar('brand-300'),
  400: cssVar('brand-400'),
  500: cssVar('brand-500'),
  600: cssVar('brand-600'),
  700: cssVar('brand-700'),
  800: cssVar('brand-800'),
  900: cssVar('brand-900'),
  950: cssVar('brand-950'),
  1000: cssVar('brand-1000'),
})

const typographyStyle = (name: string) => ({
  fontFamily: cssVar(`${name}-font-family`),
  fontSize: cssVar(`${name}-font-size`),
  fontWeight: cssVar(`${name}-font-weight`),
  letterSpacing: cssVar(`${name}-letter-spacing`),
  lineHeight: cssVar(`${name}-line-height`),
})

export const tokens = {
  color: {
    red: chromaticScale('red'),
    orange: chromaticScale('orange'),
    yellow: chromaticScale('yellow'),
    green: chromaticScale('green'),
    teal: chromaticScale('teal'),
    cyan: chromaticScale('cyan'),
    blue: chromaticScale('blue'),
    indigo: chromaticScale('indigo'),
    purple: chromaticScale('purple'),
    pink: chromaticScale('pink'),
    gray: {
      50: cssVar('color-gray-50'),
      100: cssVar('color-gray-100'),
      200: cssVar('color-gray-200'),
      300: cssVar('color-gray-300'),
      400: cssVar('color-gray-400'),
      500: cssVar('color-gray-500'),
      600: cssVar('color-gray-600'),
      700: cssVar('color-gray-700'),
      800: cssVar('color-gray-800'),
      900: cssVar('color-gray-900'),
      950: cssVar('color-gray-950'),
      975: cssVar('color-gray-975'),
      1000: cssVar('color-gray-1000'),
      1100: cssVar('color-gray-1100'),
    },
    warm: {
      50: cssVar('color-warm-50'),
      100: cssVar('color-warm-100'),
      200: cssVar('color-warm-200'),
      300: cssVar('color-warm-300'),
      400: cssVar('color-warm-400'),
      500: cssVar('color-warm-500'),
      600: cssVar('color-warm-600'),
      700: cssVar('color-warm-700'),
      800: cssVar('color-warm-800'),
      900: cssVar('color-warm-900'),
      950: cssVar('color-warm-950'),
      1000: cssVar('color-warm-1000'),
    },
    white: cssVar('color-white'),
    black: cssVar('color-black'),
    whiteAlpha: alphaScale('white-alpha'),
    blackAlpha: alphaScale('black-alpha'),
  },
  brand: brandScale(),
  semantic: {
    background: {
      default: cssVar('semantic-background-default'),
      low: cssVar('semantic-background-low'),
      inverse: cssVar('semantic-background-inverse'),
    },
    surface: {
      default: cssVar('semantic-surface-default'),
      raised: cssVar('semantic-surface-raised'),
      overlay: cssVar('semantic-surface-overlay'),
      tinted: cssVar('semantic-surface-tinted'),
      accent: cssVar('semantic-surface-accent'),
    },
    text: {
      default: cssVar('semantic-text-default'),
      low: cssVar('semantic-text-low'),
      lowest: cssVar('semantic-text-lowest'),
      placeholder: cssVar('semantic-text-placeholder'),
      helper: cssVar('semantic-text-helper'),
      disabled: cssVar('semantic-text-disabled'),
      inverse: cssVar('semantic-text-inverse'),
      link: cssVar('semantic-text-link'),
      onStatus: cssVar('semantic-text-on-status'),
    },
    icon: {
      default: cssVar('semantic-icon-default'),
      low: cssVar('semantic-icon-low'),
      disabled: cssVar('semantic-icon-disabled'),
      inverse: cssVar('semantic-icon-inverse'),
    },
    status: {
      informative: semanticStatus('informative'),
      positive: semanticStatus('positive'),
      notice: semanticStatus('notice'),
      negative: semanticStatus('negative'),
    },
    border: {
      default: cssVar('semantic-border-default'),
      emphasis: cssVar('semantic-border-emphasis'),
      focus: cssVar('semantic-border-focus'),
      selected: cssVar('semantic-border-selected'),
      disabled: cssVar('semantic-border-disabled'),
    },
    control: {
      neutral: cssVar('semantic-control-neutral'),
      inverse: cssVar('semantic-control-inverse'),
      accent: cssVar('semantic-control-accent'),
      disabled: cssVar('semantic-control-disabled'),
      selected: cssVar('semantic-control-selected'),
      selectedHover: cssVar('semantic-control-selected-hover'),
      selectedPressed: cssVar('semantic-control-selected-pressed'),
    },
    overlay: {
      hover: cssVar('semantic-overlay-hover'),
      pressed: cssVar('semantic-overlay-pressed'),
      hoverInverse: cssVar('semantic-overlay-hover-inverse'),
      pressedInverse: cssVar('semantic-overlay-pressed-inverse'),
      scrim: cssVar('semantic-overlay-scrim'),
    },
    static: {
      white: cssVar('semantic-static-white'),
      black: cssVar('semantic-static-black'),
    },
  },
  size: {
    10: cssVar('size-10'),
    11: cssVar('size-11'),
    12: cssVar('size-12'),
    13: cssVar('size-13'),
    14: cssVar('size-14'),
    16: cssVar('size-16'),
    18: cssVar('size-18'),
    20: cssVar('size-20'),
    24: cssVar('size-24'),
    26: cssVar('size-26'),
    32: cssVar('size-32'),
    40: cssVar('size-40'),
    48: cssVar('size-48'),
    56: cssVar('size-56'),
  },
  icon: {
    size: {
      10: cssVar('icon-size-10'),
      11: cssVar('icon-size-11'),
      12: cssVar('icon-size-12'),
      13: cssVar('icon-size-13'),
      14: cssVar('icon-size-14'),
      16: cssVar('icon-size-16'),
      18: cssVar('icon-size-18'),
      20: cssVar('icon-size-20'),
      24: cssVar('icon-size-24'),
      32: cssVar('icon-size-32'),
      56: cssVar('icon-size-56'),
    },
  },
  spacing: {
    '0': cssVar('spacing-0'),
    '025': cssVar('spacing-025'),
    '050': cssVar('spacing-050'),
    '075': cssVar('spacing-075'),
    '100': cssVar('spacing-100'),
    '150': cssVar('spacing-150'),
    '200': cssVar('spacing-200'),
    '250': cssVar('spacing-250'),
    '300': cssVar('spacing-300'),
    '400': cssVar('spacing-400'),
    '500': cssVar('spacing-500'),
    '600': cssVar('spacing-600'),
    '800': cssVar('spacing-800'),
    '1000': cssVar('spacing-1000'),
    '1200': cssVar('spacing-1200'),
  },
  control: {
    height: {
      xs: cssVar('control-height-xs'),
      sm: cssVar('control-height-sm'),
      md: cssVar('control-height-md'),
      lg: cssVar('control-height-lg'),
    },
  },
  border: {
    width: {
      default: cssVar('border-width-default'),
      strong: cssVar('border-width-strong'),
      selected: cssVar('border-width-selected'),
      focus: cssVar('border-width-focus'),
    },
  },
  font: {
    family: {
      sans: cssVar('font-family-sans'),
      mono: cssVar('font-family-mono'),
    },
    size: {
      10: cssVar('font-size-10'),
      11: cssVar('font-size-11'),
      12: cssVar('font-size-12'),
      13: cssVar('font-size-13'),
      14: cssVar('font-size-14'),
      16: cssVar('font-size-16'),
      18: cssVar('font-size-18'),
      20: cssVar('font-size-20'),
      22: cssVar('font-size-22'),
      24: cssVar('font-size-24'),
      28: cssVar('font-size-28'),
      30: cssVar('font-size-30'),
      32: cssVar('font-size-32'),
      34: cssVar('font-size-34'),
      36: cssVar('font-size-36'),
      40: cssVar('font-size-40'),
      48: cssVar('font-size-48'),
      60: cssVar('font-size-60'),
    },
    weight: {
      regular: cssVar('font-weight-regular'),
      medium: cssVar('font-weight-medium'),
      semibold: cssVar('font-weight-semibold'),
      bold: cssVar('font-weight-bold'),
    },
  },
  lineHeight: {
    4: cssVar('line-height-4'),
    '4_5': cssVar('line-height-4_5'),
    5: cssVar('line-height-5'),
    '5_5': cssVar('line-height-5_5'),
    6: cssVar('line-height-6'),
    '6_5': cssVar('line-height-6_5'),
    7: cssVar('line-height-7'),
    8: cssVar('line-height-8'),
    9: cssVar('line-height-9'),
    10: cssVar('line-height-10'),
    12: cssVar('line-height-12'),
    15: cssVar('line-height-15'),
    18: cssVar('line-height-18'),
  },
  letterSpacing: {
    tight: cssVar('letter-spacing-tight'),
    snug: cssVar('letter-spacing-snug'),
    normal: cssVar('letter-spacing-normal'),
  },
  typography: {
    display: {
      60: typographyStyle('typography-display-60'),
      48: typographyStyle('typography-display-48'),
    },
    heading: {
      36: typographyStyle('typography-heading-36'),
      30: typographyStyle('typography-heading-30'),
      24: typographyStyle('typography-heading-24'),
      20: typographyStyle('typography-heading-20'),
    },
    body: {
      18: {
        default: typographyStyle('typography-body-18'),
        semibold: typographyStyle('typography-body-18-semibold'),
        /** @deprecated `semibold`를 쓴다. */
        strong: typographyStyle('typography-body-18-strong'),
      },
      16: {
        default: typographyStyle('typography-body-16'),
        semibold: typographyStyle('typography-body-16-semibold'),
        /** @deprecated `semibold`를 쓴다. */
        strong: typographyStyle('typography-body-16-strong'),
      },
      14: {
        default: typographyStyle('typography-body-14'),
        semibold: typographyStyle('typography-body-14-semibold'),
        /** @deprecated `semibold`를 쓴다. */
        strong: typographyStyle('typography-body-14-strong'),
      },
      13: {
        default: typographyStyle('typography-body-13'),
        semibold: typographyStyle('typography-body-13-semibold'),
        /** @deprecated `semibold`를 쓴다. */
        strong: typographyStyle('typography-body-13-strong'),
      },
    },
    label: {
      18: {
        default: typographyStyle('typography-label-18'),
        semibold: typographyStyle('typography-label-18-semibold'),
        /** @deprecated `semibold`를 쓴다. */
        strong: typographyStyle('typography-label-18-strong'),
      },
      16: {
        default: typographyStyle('typography-label-16'),
        semibold: typographyStyle('typography-label-16-semibold'),
        /** @deprecated `semibold`를 쓴다. */
        strong: typographyStyle('typography-label-16-strong'),
      },
      14: {
        default: typographyStyle('typography-label-14'),
        semibold: typographyStyle('typography-label-14-semibold'),
        /** @deprecated `semibold`를 쓴다. */
        strong: typographyStyle('typography-label-14-strong'),
      },
      13: {
        default: typographyStyle('typography-label-13'),
        semibold: typographyStyle('typography-label-13-semibold'),
        /** @deprecated `semibold`를 쓴다. */
        strong: typographyStyle('typography-label-13-strong'),
      },
      12: {
        default: typographyStyle('typography-label-12'),
        semibold: typographyStyle('typography-label-12-semibold'),
        /** @deprecated `semibold`를 쓴다. */
        strong: typographyStyle('typography-label-12-strong'),
      },
      11: typographyStyle('typography-label-11'),
      10: typographyStyle('typography-label-10'),
    },
    caption: {
      12: typographyStyle('typography-caption-12'),
      11: typographyStyle('typography-caption-11'),
      10: typographyStyle('typography-caption-10'),
    },
  },
  corner: {
    control: {
      scale: cssVar('corner-control-scale'),
      curve: cssVar('corner-control-curve'),
    },
    surface: {
      scale: cssVar('corner-surface-scale'),
      curve: cssVar('corner-surface-curve'),
    },
  },
  radius: {
    none: cssVar('radius-none'),
    xs: cssVar('radius-xs'),
    sm: cssVar('radius-sm'),
    md: cssVar('radius-md'),
    lg: cssVar('radius-lg'),
    xl: cssVar('radius-xl'),
    '2xl': cssVar('radius-2xl'),
    '3xl': cssVar('radius-3xl'),
    '4xl': cssVar('radius-4xl'),
    '5xl': cssVar('radius-5xl'),
    full: cssVar('radius-full'),
  },
  duration: {
    '50': cssVar('duration-50'),
    '100': cssVar('duration-100'),
    '150': cssVar('duration-150'),
    '200': cssVar('duration-200'),
    '250': cssVar('duration-250'),
    '300': cssVar('duration-300'),
    '400': cssVar('duration-400'),
    '500': cssVar('duration-500'),
    '600': cssVar('duration-600'),
  },
  easing: {
    decelerate: cssVar('easing-decelerate'),
    accelerate: cssVar('easing-accelerate'),
    balanced: cssVar('easing-balanced'),
    linear: cssVar('easing-linear'),
  },
  motion: {
    enter: {
      duration: cssVar('motion-enter-duration'),
      easing: cssVar('motion-enter-easing'),
    },
    exit: {
      duration: cssVar('motion-exit-duration'),
      easing: cssVar('motion-exit-easing'),
    },
    move: {
      duration: cssVar('motion-move-duration'),
      easing: cssVar('motion-move-easing'),
    },
    expand: {
      duration: cssVar('motion-expand-duration'),
      easing: cssVar('motion-expand-easing'),
    },
    collapse: {
      duration: cssVar('motion-collapse-duration'),
      easing: cssVar('motion-collapse-easing'),
    },
    transition: {
      duration: cssVar('motion-transition-duration'),
      easing: cssVar('motion-transition-easing'),
    },
    press: {
      duration: cssVar('motion-press-duration'),
      easing: cssVar('motion-press-easing'),
    },
    hover: {
      duration: cssVar('motion-hover-duration'),
      easing: cssVar('motion-hover-easing'),
    },
    continuous: {
      easing: cssVar('motion-continuous-easing'),
    },
  },
  shadow: {
    none: cssVar('shadow-none'),
    sm: cssVar('shadow-sm'),
    md: cssVar('shadow-md'),
    lg: cssVar('shadow-lg'),
    xl: cssVar('shadow-xl'),
    '2xl': cssVar('shadow-2xl'),
  },
} as const

export type Tokens = typeof tokens
