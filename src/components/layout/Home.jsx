import React from 'react'
import { Link } from 'react-router-dom'

const Home = () => {
  return (
    <div>
      home page <br />
      <button className=' w-30 h-10 bg-amber-200 rounded-2xl '><Link to={"/login"}>Login</Link></button>
      <button className=' w-30 h-10 bg-amber-200 rounded-2xl '><Link to={"/register"}>Register</Link></button>
    </div>
  )
}

export default Home
