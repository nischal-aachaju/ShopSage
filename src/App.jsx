
import Login from './page/Login'
import Register from './page/Register'
import ForgotPassword from "./page/ForgotPassword"
import { Route, Routes } from 'react-router-dom'
import Dashboard from './components/layout/Dashboard'
import Home from './components/layout/Home'
import { DASHBOARD_ROUTE, LOGIN_ROUTE, REGISTER_ROUTE,FORGOT_PASSWORD_ROUTE  } from './constants/routes'

const App = () => {
  return (
   <Routes>
    <Route path='/' element={<Home/>}/>
    <Route path={`${REGISTER_ROUTE}`} element={<Register/>} />
    <Route path={`${LOGIN_ROUTE}`} element={<Login/>} />
    <Route path={`${DASHBOARD_ROUTE}`} element={<Dashboard/>}/>
    <Route path={FORGOT_PASSWORD_ROUTE} element={<ForgotPassword />} />
   </Routes>
  )
}

export default App
