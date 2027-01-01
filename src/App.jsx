import { Route, Routes } from "react-router-dom";
import { lazy, Suspense } from "react";
import { ToastContainer } from "react-toastify";
import CustomerLayout from "./components/layout/CustomerLayout";

import Home from "./page/Home";
import Cart from "./page/Cart";
const Products = lazy(() => import("./page/Products"));
import Login from "./page/Login";
import Register from "./page/Register";
import ForgotPassword from "./page/ForgotPassword";
import ResetPassword from "./page/ResetPassword";
import ProductDetails from "./page/ProductDetails";
import {
  CART_ROUTE,
 
  DASHBOARD_ROUTE,
  FORGOT_PASSWORD_ROUTE,
  HOME_ROUTE,
  LOGIN_ROUTE,
  CHECKOUT_ROUTE,
  PRODUCTS_ROUTE,
  PRODUCT_CATEGORY_ROUTE,
  REGISTER_ROUTE,
  RESET_PASSWORD_ROUTE,
  PRODUCT_DETAIL_ROUTE,
  PROFILE_ROUTE,
  PROFILE_EDIT_ROUTE,
  ORDERS_ROUTE,
} from "./constants/routes";
import Profile from "./page/Profile";
import EditProfile from "./page/EditProfile";
import Orders from "./page/Orders";
import Dashboard from "./page/Dashboard";
import Checkout from "./page/Checkout";

const App = () => {
  return (
    <>
      <Routes>
        <Route element={<CustomerLayout />}>
 <Route path={HOME_ROUTE} element={<Home />} />
          <Route
            path={PRODUCTS_ROUTE}
            element={
              <Suspense
                fallback={<div className="p-10 text-center">Loading...</div>}
              >
                <Products />
              </Suspense>
            }
          />
          <Route path={PRODUCT_CATEGORY_ROUTE} element={<Products />} />
          <Route path={PRODUCT_DETAIL_ROUTE} element={<ProductDetails />} />


          <Route path={CART_ROUTE} element={<Cart />} />
          <Route path={CHECKOUT_ROUTE} element={<Checkout />} />  
          <Route path={DASHBOARD_ROUTE} element={<Dashboard />} />
          <Route path={PROFILE_ROUTE} element={<Profile />} />
          <Route path={PROFILE_EDIT_ROUTE} element={<EditProfile />} />
          <Route path={ORDERS_ROUTE} element={<Orders />} />
        </Route>

        <Route path={REGISTER_ROUTE} element={<Register />} />
        <Route path={LOGIN_ROUTE} element={<Login />} />
        <Route path={RESET_PASSWORD_ROUTE} element={<ResetPassword />} />
        <Route path={FORGOT_PASSWORD_ROUTE} element={<ForgotPassword />} />

   
      </Routes>
      <ToastContainer position="top-right" autoClose={3000} />
    </>
  );
};

export default App;
