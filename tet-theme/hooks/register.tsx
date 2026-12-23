import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene'

const NAME = 'tet-village'

// Warm rice paper by day, plum lacquer at night. Peach blossom leads, lucky red and apricot gold follow.
export const { theme, problems } = makeColors({
  label: 'Tết',
  roles: { accent: '#c23a66', danger: '#c2331c', success: '#4a7d38', warning: '#c08a14', pro: '#7a4a96' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#f8eee0',
        'surface-1': '#fbf4e9',
        'surface-2': '#fefaf3',
        'text-primary': '#301a18',
        'text-secondary': '#5a403a',
        'text-muted': '#6e534b',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#1d1220',
        'surface-1': '#251828',
        'surface-2': '#2c1e2f',
        'surface-3': '#302133',
        'text-primary': '#f8ecdf',
        'text-secondary': '#dcc8c4',
        'text-muted': '#b9a2a6',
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
    UserMessage: { backgroundColor: '#b01f28', color: '#fff4d9', radius: 16, borderColor: '#e3ae45', borderWidth: 1.5 },
    // Solid cards carry the words, so the scene behind can stay sharp.
    AssistantMessage: { backgroundColor: 'surface-1', radius: 14, paddingX: 16, paddingY: 12 },
    ToolUse: { backgroundColor: 'surface-1', radius: 8, paddingX: 10, paddingY: 4 },
  },
  // Soft plucked-sounding bells on a five-note scale, silent until the person turns the theme's sound on.
  sound: {
    cues: {
      done: { layers: [{ wave: 'bell', notes: ['D5', 'E5', 'G5', 'A5'], step: 0.13, gain: 0.2 }] },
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

    return <Svg source={SCENE} alt="Petals drifting past red lanterns, blossom branches, a kumquat tree and a village house" isInteractive />
  })
}
