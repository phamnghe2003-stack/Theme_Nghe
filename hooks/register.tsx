import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene'

const NAME = 'christmas-village'

// Snowy morning by day, pine forest at night. Berry leads, gold and pine follow.
export const { theme, problems } = makeColors({
  label: 'Christmas',
  roles: { accent: '#b3303a', danger: '#c2410c', success: '#2f7d55', warning: '#b7801f', pro: '#7a4f8f' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#edf1ec',
        'surface-1': '#f4f7f3',
        'surface-2': '#fbfcfa',
        'text-primary': '#1b2a24',
        'text-secondary': '#40524a',
        'text-muted': '#56685f',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0f1d1a',
        'surface-1': '#152521',
        'surface-2': '#1b2d28',
        'surface-3': '#1e302a',
        'text-primary': '#f3eee2',
        'text-secondary': '#cdd2c6',
        'text-muted': '#a3aea4',
      },
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: NAME, glass: { blur: 0, opacity: 0.12 } },
}

const EXTRAS: ThemeSetArgs = {
  style: {
    Heading: { fontFamily: ['serif'] },
    UserMessage: { backgroundColor: '#9c2630', color: '#fff6ea', radius: 16 },
    // Solid cards carry the words, so the scene behind can stay sharp.
    AssistantMessage: { backgroundColor: 'surface-1', radius: 14, paddingX: 16, paddingY: 12 },
    ToolUse: { backgroundColor: 'surface-1', radius: 8, paddingX: 10, paddingY: 4 },
  },
  // Quiet bells, silent until the person turns the theme's sound on.
  sound: {
    cues: {
      done: { layers: [{ wave: 'bell', notes: ['G5', 'E5', 'C6'], step: 0.14, gain: 0.2 }] },
      send: { layers: [{ wave: 'bell', notes: ['C6'], gain: 0.12 }] },
    },
  },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    try {
      await $.theme.set({ ...LOOK, ...EXTRAS })
    } catch (error) {
      // A build without `style` or `sound` still gets the colors and the scene.
      $.ui.log(String(error))
      await $.theme.set(LOOK)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== NAME) {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Snow falling on a cabin and a Christmas tree under fairy lights" isInteractive />
  })
}
