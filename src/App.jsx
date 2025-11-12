import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import Deom from './component/Deom'
import Sidebar from './component/Sidebar'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
       <Sidebar/>
       {/* <Deom/> */}
    </>
  )
}

export default App
