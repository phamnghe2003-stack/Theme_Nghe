import { expect, test } from 'claude-code/testing'

import { problems, theme } from './register'

test('desktop will paint the palette', () => {
  expect(problems.filter(line => line.startsWith("Desktop won't paint"))).toEqual([])
})

test('the scene draws on desktop and mobile', async ($) => {
  for (const surface of ['desktop', 'mobile'] as const) {
    const ui = await $.ui.mount({
      plugin: 'crystal-champion-theme',
      component: 'Backdrop',
      requestId: 'backdrop',
      props: { scene: 'crystal-champion', plugin: 'crystal-champion-theme', glass: false },
      surface,
    })
    expect(await ui.find({ type: 'Svg' })).toBeDefined()
    await ui.unmount()
  }
})
