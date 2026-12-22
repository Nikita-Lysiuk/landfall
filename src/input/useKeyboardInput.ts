import { useEffect, useRef } from 'react'

export type SteeringInput = {
  /** 1 forward, -1 backward. */
  throttle: number
  /** 1 left, -1 right. */
  steer: number
}

const KEYS = {
  forward: ['KeyW', 'ArrowUp'],
  backward: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
}

export function useKeyboardInput() {
  const input = useRef<SteeringInput>({ throttle: 0, steer: 0 })

  useEffect(() => {
    const pressed = new Set<string>()
    const isDown = (codes: string[]) => Number(codes.some((code) => pressed.has(code)))
    const update = () => {
      input.current.throttle = isDown(KEYS.forward) - isDown(KEYS.backward)
      input.current.steer = isDown(KEYS.left) - isDown(KEYS.right)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      pressed.add(event.code)
      update()
    }
    const onKeyUp = (event: KeyboardEvent) => {
      pressed.delete(event.code)
      update()
    }
    const onBlur = () => {
      pressed.clear()
      update()
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
    }
  }, [])

  return input
}
