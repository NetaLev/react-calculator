import styles from './Toast.module.css'
import type { ToastProps } from './Toast.types'

function Toast({ message }: ToastProps) {
  return (
    <div className={styles.region} role="status">
      {message && <p className={styles.toast}>{message}</p>}
    </div>
  )
}

export default Toast
