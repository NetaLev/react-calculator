import { useEffect, useRef, useState } from 'react'
import styles from './ExpressionDisplayArea.module.css'
import type { ExpressionDisplayAreaProps } from './ExpressionDisplayArea.types'

function ExpressionDisplayArea({ expression }: ExpressionDisplayAreaProps) {
  const [overflowing, setOverflowing] = useState(false)
  const areaRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const area = areaRef.current
    const text = textRef.current
    if (!area || !text) return
    const observer = new ResizeObserver(() =>
      setOverflowing(area.scrollHeight > area.clientHeight),
    )
    observer.observe(area)
    observer.observe(text)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const area = areaRef.current
    if (area) area.scrollTop = area.scrollHeight
  }, [expression])

  return (
    <div
      ref={areaRef}
      className={styles.area}
      role="group"
      aria-label="Expression"
      tabIndex={overflowing ? 0 : undefined}
    >
      <div ref={textRef}>{expression}</div>
    </div>
  )
}

export default ExpressionDisplayArea
