import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene'

const NAME = 'jade-dragon'

// Golden cloud light by day, ink-blue sky at night. Jade leads, amber and violet follow.
export const { theme, problems } = makeColors({
  label: 'Jade Dragon',
  roles: { accent: '#16806e', danger: '#c23b2e', success: '#5b8a2a', warning: '#c08a14', pro: '#7350a8' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#f3f0e2',
        'surface-1': '#f8f6ec',
        'surface-2': '#fdfcf6',
        'text-primary': '#16292a',
        'text-secondary': '#3d5150',
        'text-muted': '#536664',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0e1a26',
        'surface-1': '#13212e',
        'surface-2': '#192937',
        'surface-3': '#1c2d3b',
        'text-primary': '#eef3ea',
        'text-secondary': '#c5d2d0',
        'text-muted': '#9caeb0',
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
    UserMessage: { backgroundColor: '#0f6456', color: '#f6fbee', radius: 16, borderColor: '#d9a441', borderWidth: 1.5 },
    // Solid cards carry the words, so the scene behind can stay sharp.
    AssistantMessage: { backgroundColor: 'surface-1', radius: 14, paddingX: 16, paddingY: 12 },
    ToolUse: { backgroundColor: 'surface-1', radius: 8, paddingX: 10, paddingY: 4 },
  },
  // Soft plucked-sounding bells on a five-note scale, silent until the person turns the theme's sound on.
  sound: {
    cues: {
      done: { layers: [{ wave: 'bell', notes: ['E5', 'A5', 'B5'], step: 0.13, gain: 0.2 }] },
      send: { layers: [{ wave: 'bell', notes: ['E6'], gain: 0.12 }] },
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

    return <Svg source={SCENE} alt="A jade dragon chasing a glowing amber pearl over a sea of clouds" isInteractive />
  })
}
