
import Login from './page/Login'
import Register from './page/Register'
import { Route, Routes } from 'react-router-dom'
import Dashboard from './components/layout/Dashboard'
import Home from './components/layout/Home'
import { DASHBOARD_ROUTE, HOME_ROUTE, LOGIN_ROUTE, REGISTER_ROUTE, RESET_PASSWORD_ROUTE } from './constants/routes'
import ResetPassword from './page/ResetPassword'

const App = () => {
  return (
   <Routes>
    <Route path={`${HOME_ROUTE}`} element={<Home/>}/>
    <Route path={`${REGISTER_ROUTE}`} element={<Register/>} />
    <Route path={`${LOGIN_ROUTE}`} element={<Login/>} />
    <Route path={`${RESET_PASSWORD_ROUTE}`} element={<ResetPassword/>}/>
    <Route path={`${DASHBOARD_ROUTE}`} element={<Dashboard/>}/>
   </Routes>
  )
}

export default App
