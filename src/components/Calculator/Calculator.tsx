import { useEffect, useReducer, useRef, useState } from 'react'
import Toast from '@/components/Toast/Toast'
import { reduce } from '@/input/reducer/reducer'
import { INITIAL_STATE } from '@/input/reducer/reducer.constants'
import type { CalculatorState } from '@/input/reducer/reducer.types'
import {
  BUTTONS,
  REJECTION_MESSAGES,
  TOAST_DURATION_MS,
} from './Calculator.constants'
import styles from './Calculator.module.css'

function Calculator() {
  const [state, dispatch] = useReducer(reduce, INITIAL_STATE)
  const [expiredToast, setExpiredToast] = useState<CalculatorState | null>(null)
  const [overflowing, setOverflowing] = useState(false)
  const expressionRef = useRef<HTMLDivElement>(null)
  const expressionTextRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (state.rejection === null) return
    const timer = setTimeout(() => setExpiredToast(state), TOAST_DURATION_MS)
    return () => clearTimeout(timer)
  }, [state])

  useEffect(() => {
    const line = expressionRef.current
    const text = expressionTextRef.current
    if (!line || !text) return
    const observer = new ResizeObserver(() =>
      setOverflowing(line.scrollHeight > line.clientHeight),
    )
    observer.observe(line)
    observer.observe(text)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const line = expressionRef.current
    if (line) line.scrollTop = line.scrollHeight
  }, [state.expression])

  const toastMessage =
    state.rejection !== null && state !== expiredToast
      ? REJECTION_MESSAGES[state.rejection]
      : null

  return (
    <section className={styles.calculator} aria-label="Calculator">
      <output className={styles.display} aria-label="Display">
        <div
          ref={expressionRef}
          className={styles.expression}
          role="group"
          aria-label="Expression"
          tabIndex={overflowing ? 0 : undefined}
        >
          <div ref={expressionTextRef}>{state.expression}</div>
        </div>
        <div className={styles.result} role="group" aria-label="Result">
          {state.result}
        </div>
      </output>
      <Toast message={toastMessage} />
      <div className={styles.keypadArea}>
        <div className={styles.keypad} role="group" aria-label="Keypad">
          {BUTTONS.map((button) => (
            <button
              key={button.id}
              type="button"
              className={
                button.action.type === 'delete'
                  ? `${styles.button} ${styles.delete}`
                  : styles.button
              }
              aria-label={button.ariaLabel}
              onClick={() => dispatch(button.action)}
            >
              {button.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Calculator
