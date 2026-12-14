import { useEffect, useState } from 'react'
import { NOTHING_EXPIRED, TOAST_DURATION_MS } from './Toast.constants'
import styles from './Toast.module.css'
import type { ToastProps } from './Toast.types'

function Toast({ message, trigger }: ToastProps) {
  const [expiredTrigger, setExpiredTrigger] = useState<unknown>(NOTHING_EXPIRED)

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(
      () => setExpiredTrigger(trigger),
      TOAST_DURATION_MS,
    )
    return () => clearTimeout(timer)
  }, [message, trigger])

  const visible = message && trigger !== expiredTrigger

  return (
    <div className={styles.region} role="status">
      {visible && <p className={styles.toast}>{message}</p>}
    </div>
  )
}

export default Toast
