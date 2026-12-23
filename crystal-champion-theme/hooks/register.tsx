import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene'

const NAME = 'crystal-champion'

// Pearl dawn by day, deep indigo at night. Crystal blue leads, gold and violet follow.
export const { theme, problems } = makeColors({
  label: 'Crystal Champion',
  roles: { accent: '#3f68c8', danger: '#c0355a', success: '#2f8a72', warning: '#c4922a', pro: '#8450b8' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#eeeffa',
        'surface-1': '#f5f6fd',
        'surface-2': '#fcfcff',
        'text-primary': '#1c2046',
        'text-secondary': '#434869',
        'text-muted': '#5a5f80',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0d0f2a',
        'surface-1': '#131636',
        'surface-2': '#191d42',
        'surface-3': '#1e224a',
        'text-primary': '#f0f0fc',
        'text-secondary': '#c8c9e2',
        'text-muted': '#a0a2c2',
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
    UserMessage: { backgroundColor: '#2b3f96', color: '#fbf9f0', radius: 16, borderColor: '#d9a441', borderWidth: 1.5 },
    // Solid cards carry the words, so the scene behind can stay sharp.
    AssistantMessage: { backgroundColor: 'surface-1', radius: 14, paddingX: 16, paddingY: 12 },
    ToolUse: { backgroundColor: 'surface-1', radius: 8, paddingX: 10, paddingY: 4 },
  },
  // Soft plucked-sounding bells on a five-note scale, silent until the person turns the theme's sound on.
  sound: {
    cues: {
      done: { layers: [{ wave: 'bell', notes: ['A4', 'E5', 'B5', 'C6'], step: 0.13, gain: 0.2 }] },
      send: { layers: [{ wave: 'bell', notes: ['G5'], gain: 0.12 }] },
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

    return <Svg source={SCENE} alt="A number 10 champion in football kit raising a crystal chalice before two spirits of light and a valley of lanterns" isInteractive />
  })
}
