import { useState } from 'react'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <main className="App">
      <h1>React App</h1>
      <p>Minimal React app (Vite template cleaned).</p>
      <div className="card">
        <button onClick={() => setCount((c) => c + 1)}>
          count is {count}
        </button>
      </div>
    </main>
  )
}

export default App
