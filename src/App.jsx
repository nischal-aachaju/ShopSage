
import Login from './page/Login'
import { Route, Routes, useNavigate } from 'react-router-dom'
import Dashboard from './components/layout/Dashboard'
import Home from './components/layout/Home'
import { DASHBOARD_ROUTE, LOGIN_ROUTE } from './constants/routes'

const App = () => {
  return (
   <Routes>
    <Route path='/' element={<Home/>}/>
    <Route path={`${LOGIN_ROUTE}`} element={<Login/>} />
    <Route path={`${DASHBOARD_ROUTE}`} element={<Dashboard/>}/>
   </Routes>
  )
}

export default App
