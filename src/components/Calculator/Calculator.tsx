import { useReducer } from 'react'
import ExpressionDisplayArea from '@/components/ExpressionDisplayArea/ExpressionDisplayArea'
import Toast from '@/components/Toast/Toast'
import { reduce } from '@/input/reducer/reducer'
import { INITIAL_STATE } from '@/input/reducer/reducer.constants'
import { BUTTONS, REJECTION_MESSAGES } from './Calculator.constants'
import styles from './Calculator.module.css'

function Calculator() {
  const [state, dispatch] = useReducer(reduce, INITIAL_STATE)

  return (
    <section className={styles.calculator} aria-label="Calculator">
      <div className={styles.layout}>
        <output className={styles.display} aria-label="Display">
          <ExpressionDisplayArea expression={state.expression} />
          <div className={styles.result} role="group" aria-label="Result">
            {state.result}
          </div>
        </output>
        <Toast
          message={state.rejection && REJECTION_MESSAGES[state.rejection]}
          trigger={state}
        />
        <div className={styles.keypad} role="group" aria-label="Keypad">
          {BUTTONS.map((button) => (
            <button
              key={button.id}
              type="button"
              className={[
                styles.button,
                styles[button.role],
                button.action.type === 'delete' && styles.delete,
              ]
                .filter(Boolean)
                .join(' ')}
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
