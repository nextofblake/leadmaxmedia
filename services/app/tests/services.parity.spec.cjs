const {test, expect} = require('@playwright/test')
const {watch, isReactive} = require('vue')

test('Vue subscribers observe image load and timed flips; network readiness is reactive', async () => {
  const {default: profile} = await import('../src/services/ProfileService.js')
  const {default: network} = await import('../src/services/NetworkService.js')
  expect(isReactive(profile)).toBe(true)
  expect(isReactive(network)).toBe(true)
  const images = [], seen = [], readiness = []
  const original = globalThis.Image
  globalThis.Image = class { constructor() { images.push(this) } }
  const stop = watch(() => [profile.loaded, profile.showFront], v => seen.push(v), {flush:'sync'})
  const stopNetwork = watch(() => network.supportsVideo, v => readiness.push(v), {flush:'sync'})
  try {
    profile.boot(); expect(images[0].src).toBe(profile.frontImage); images[0].onload()
    const flip = profile.flipImage(); expect(seen).toEqual([[true,true],[true,false]])
    expect(await flip).toBe(true); stop(); await profile.flipImage(); expect(seen).toHaveLength(2)
    await network.boot(); await network.boot(); expect(readiness).toEqual([true])
  } finally {
    stop(); stopNetwork(); if(original === undefined) delete globalThis.Image; else globalThis.Image = original
  }
})
