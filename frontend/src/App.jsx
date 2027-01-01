import './App.css'

import Landing from './pages/public/Landing'
import Login from './pages/public/Login'
import CustomerRegister from './pages/public/CustomerRegister'

import {Routes, Route} from 'react-router-dom'
function App() {

  return (
    <>
    <Routes>
        <Route path="/" element={<Landing />}></Route>
        <Route path="/login" element={<Login />}></Route>
        <Route path="/customer/register" element={<CustomerRegister />}></Route>
      </Routes>
    </>
  )
}

export default App
