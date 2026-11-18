import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { publishToChannel, subscribeToChannel } from './crossTabSync.js'

describe('crossTabSync', () => {
  let originalBroadcastChannel
  let originalAddEventListener
  let originalRemoveEventListener

  beforeEach(() => {
    originalBroadcastChannel = globalThis.BroadcastChannel
    originalAddEventListener = globalThis.addEventListener
    originalRemoveEventListener = globalThis.removeEventListener
  })

  afterEach(() => {
    globalThis.BroadcastChannel = originalBroadcastChannel
    globalThis.addEventListener = originalAddEventListener
    globalThis.removeEventListener = originalRemoveEventListener
    delete globalThis.BroadcastChannel
  })

  describe('with BroadcastChannel', () => {
    it('delivers a published payload to subscribers of the same channel', () => {
      // A tiny in-memory BroadcastChannel stand-in: messages reach every other
      // live instance with the same name, mirroring the real API.
      const bus = new Map()
      globalThis.BroadcastChannel = class {
        constructor(name) {
          this.name = name
          this.onmessage = null
          if (!bus.has(name)) bus.set(name, new Set())
          bus.get(name).add(this)
        }
        postMessage(data) {
          for (const peer of bus.get(this.name)) {
            if (peer !== this && peer.onmessage) peer.onmessage({ data })
          }
        }
        close() {
          bus.get(this.name)?.delete(this)
        }
      }

      const received = []
      const unsubscribe = subscribeToChannel('test', (payload) => received.push(payload))

      publishToChannel('test', { id: 'p1' })
      publishToChannel('test', { id: 'p2' })

      expect(received).toEqual([{ id: 'p1' }, { id: 'p2' }])
      unsubscribe()
    })

    it('stops delivering after unsubscribe', () => {
      const bus = new Map()
      globalThis.BroadcastChannel = class {
        constructor(name) {
          this.name = name
          this.onmessage = null
          if (!bus.has(name)) bus.set(name, new Set())
          bus.get(name).add(this)
        }
        postMessage(data) {
          for (const peer of bus.get(this.name)) {
            if (peer !== this && peer.onmessage) peer.onmessage({ data })
          }
        }
        close() {
          bus.get(this.name)?.delete(this)
        }
      }

      const received = []
      const unsubscribe = subscribeToChannel('test', (payload) => received.push(payload))
      unsubscribe()

      publishToChannel('test', { id: 'after' })
      expect(received).toEqual([])
    })
  })

  describe('without BroadcastChannel (storage fallback)', () => {
    it('subscribes via the storage event and unwraps the payload', () => {
      delete globalThis.BroadcastChannel
      const listeners = new Map()
      globalThis.addEventListener = vi.fn((type, handler) => {
        if (!listeners.has(type)) listeners.set(type, new Set())
        listeners.get(type).add(handler)
      })
      globalThis.removeEventListener = vi.fn((type, handler) => {
        listeners.get(type)?.delete(handler)
      })

      const received = []
      const unsubscribe = subscribeToChannel('fixed', (payload) => received.push(payload))

      // Simulate another tab writing the key.
      const handler = [...listeners.get('storage')][0]
      handler({
        key: 'melano:sync-message:fixed',
        newValue: JSON.stringify({ payload: { id: 'x' }, nonce: 1 }),
      })
      expect(received).toEqual([{ id: 'x' }])

      // Unrelated keys and unknown channels are ignored.
      handler({ key: 'other', newValue: '1' })
      handler({ key: 'melano:sync-message:different', newValue: JSON.stringify({ payload: {} }) })
      expect(received).toEqual([{ id: 'x' }])

      unsubscribe()
      expect(globalThis.removeEventListener).toHaveBeenCalled()
    })
  })

  it('returns a no-op unsubscribe for a non-function handler', () => {
    const unsubscribe = subscribeToChannel('test', null)
    expect(() => unsubscribe()).not.toThrow()
  })
})
