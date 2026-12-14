import Calculator from '@/components/Calculator/Calculator'
import styles from './App.module.css'

function App() {
  return (
    <main>
      <h1 className={styles.visuallyHidden}>Calculator</h1>
      <Calculator />
    </main>
  )
}

export default App
