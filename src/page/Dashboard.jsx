import { Link } from "react-router-dom"
import { HOME_ROUTE } from "../constants/routes"
import { ArrowLeft } from "lucide-react"

const Dashboard = () => {
 
  return (
    <div  className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 flex flex-col  gap-4  ">
      <Link to={HOME_ROUTE} className="mb-6 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-black">
                <ArrowLeft size={16} aria-hidden="true" /> Continue shopping
              </Link>
      Dashboard page after login
     
    </div>
  )
}

export default Dashboard
