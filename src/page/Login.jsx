
import { useState } from "react"
import { useForm } from "react-hook-form"
import { login } from "../api/auth"
<<<<<<< HEAD
import { useNavigate, Link } from "react-router-dom";
import {  HOME_ROUTE } from "../constants/routes";
import { toast } from 'react-toastify'
import PasswordInput from "../components/UI/PasswordInput"
import { X } from "lucide-react";
=======
import { useNavigate,Link  } from "react-router-dom";
import { DASHBOARD_ROUTE } from "../constants/routes";
import { toast } from 'react-toastify'
import PasswordInput from "../components/UI/PasswordInput"
>>>>>>> 03527946c9c5f0be32b7d0d64460b7b53342e600

const inputClass =
    "w-full rounded border border-gray-300 bg-[#f8faf7] px-3.5 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"

export default function Login() {
    const navigate = useNavigate();
    const [error, setError] = useState("")
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm({
        defaultValues: { email: "", password: "" },
    })

    const onSubmit = async (data) => {
        setError("")
        try {
            const response = await login({ email: data.email.trim(), password: data.password })
            const token = response.data.token;
            localStorage.setItem("token", token)
            navigate(HOME_ROUTE, { replace: true });
            toast.success('Logged in successfully!')


        } catch (error) {

            toast.error(error.response?.data?.message || 'Login failed')
        }
    }

    return (
        <div className="w-full min-h-screen  flex justify-center items-center bg-[#f8faf7] px-4">

            <form
                className=" relative w-full max-w-100 bg-ternary rounded-lg border border-gray-200 shadow-sm px-7 py-8 flex flex-col"
                onSubmit={handleSubmit(onSubmit)}
                noValidate
            >
                <button className="cursor-pointer hover:bg-red-300 transition-all absolute top-4 right-4" onClick={() => navigate(HOME_ROUTE)}>
                    <X />
                </button>
                <h1 className="text-3xl font-semibold text-center text-gray-900">
                    Welcome back
                </h1>
                <p className="mt-2 mb-8 text-sm text-center text-gray-500">
                    Please enter your details to sign in.
                </p>

                {error && (
                    <p role="alert" className="mb-4 text-sm text-center text-red-600">
                        {error}
                    </p>
                )}

                <label htmlFor="email" className="mb-1.5 text-sm text-gray-800">
                    Email
                </label>
                <input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    className={inputClass}
                    aria-invalid={errors.email ? "true" : "false"}
                    {...register("email", {
                        required: "Email is required",
                        pattern: {
                            value: /^\s*[^\s@]+@[^\s@]+\.[^\s@]+\s*$/,
                            message: "Enter a valid email",
                        },
                    })}
                />
                {errors.email && (
                    <p role="alert" className="mt-1 text-xs text-red-600">
                        {errors.email.message}
                    </p>
                )}

                <div className="mt-4 mb-1.5 flex justify-between items-center text-sm">
                    <label htmlFor="password" className="text-gray-800">
                        Password
                    </label>
                    <Link to="/forgot-password">Forgot Password?</Link>
                </div>
                <PasswordInput
                    id="password"
                    placeholder="••••••••"
                    className={inputClass}
                    aria-invalid={errors.password ? "true" : "false"}
                    {...register("password", { required: "Password is required" })}
                />
                {errors.password && (
                    <p role="alert" className="mt-1 text-xs text-red-600">
                        {errors.password.message}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="mt-6 w-full rounded bg-primary py-3 text-sm font-medium text-white cursor-pointer hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                    {isSubmitting ? "Signing in..." : "Sign In"}
                </button>


                <p className="mt-7 text-sm text-center text-gray-500">
                    Don't have an account?{" "}
                    <Link to="/register" className="ml-1 text-primary hover:underline">
                        Create an Account
                    </Link>
                </p>
            </form>

        </div>
    )
}