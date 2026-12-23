import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene'

const NAME = 'jade-dragon-dark'

// Black jade: every surface leans green. Jade leads, amber and violet follow.
// One half alone, so the app shows dark whatever its own setting.
export const { theme, problems } = makeColors({
  label: 'Jade Dragon Dark',
  only: 'dark',
  roles: { accent: '#1f9c80', danger: '#c23b2e', success: '#6f9f35', warning: '#d09a2c', pro: '#8a68cc' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#071517',
        'surface-1': '#0b1c1e',
        'surface-2': '#0f2224',
        'surface-3': '#112527',
        'text-primary': '#eaf5ec',
        'text-secondary': '#bfd3ca',
        'text-muted': '#94ada5',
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
    UserMessage: { backgroundColor: '#0b4a3f', color: '#f0faee', radius: 16, borderColor: '#d9a441', borderWidth: 1.5 },
    // Solid cards carry the words, so the scene behind can stay sharp.
    AssistantMessage: { backgroundColor: 'surface-1', radius: 14, paddingX: 16, paddingY: 12 },
    ToolUse: { backgroundColor: 'surface-1', radius: 8, paddingX: 10, paddingY: 4 },
  },
  // Soft plucked-sounding bells on a five-note scale, lower than the day theme, silent until the person turns the theme's sound on.
  sound: {
    cues: {
      done: { layers: [{ wave: 'bell', notes: ['A4', 'E5', 'A5'], step: 0.13, gain: 0.2 }] },
      send: { layers: [{ wave: 'bell', notes: ['A5'], gain: 0.12 }] },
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

    return <Svg source={SCENE} alt="A jade dragon coiled around the moon at night, chasing a glowing amber pearl" isInteractive />
  })
}
