import { BUTTONS } from './Calculator.constants'
import styles from './Calculator.module.css'

function Calculator() {
  // Display values come from the calculator logic in a later step.
  const expression = ''
  const result = ''

  return (
    <section className={styles.calculator} aria-label="Calculator">
      <output
        className={styles.display}
        aria-live="polite"
        aria-label="Display"
      >
        <div className={styles.expression}>{expression}</div>
        <div className={styles.result}>{result}</div>
      </output>
      <div className={styles.keypadArea}>
        <div className={styles.keypad} role="group" aria-label="Keypad">
          {BUTTONS.map((button) => (
            <button
              key={button.id}
              type="button"
              className={
                button.kind === 'delete'
                  ? `${styles.button} ${styles.delete}`
                  : styles.button
              }
              aria-label={button.ariaLabel}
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
