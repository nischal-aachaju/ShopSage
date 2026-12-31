import { useState } from "react"
import { useForm } from "react-hook-form"
import { Link, useNavigate } from "react-router-dom"
import { forgotPassword } from "../api/auth"
import { RESET_PASSWORD_ROUTE } from "../constants/routes"
import { toast } from "react-toastify"

const inputClass =
    "w-full rounded border border-gray-300 bg-[#f8faf7] px-3.5 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"

export default function ForgotPassword() {
    const [message, setMessage] = useState("")
    const [error, setError] = useState("")
    const navigate=useNavigate();
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm({
        defaultValues: { email: "" },
    })

   const onSubmit = async ({ email }) => {
    setMessage("")
    setError("")

    try {
       const response= await forgotPassword({ email: email.trim() })
       localStorage.setItem("resetToken", JSON.stringify(response.data))
        setMessage("If an account exists for this email, you’ll receive a password reset link.")
        toast.success('Reset link sent successfully!')
        setTimeout(()=>{
            navigate(RESET_PASSWORD_ROUTE,{replace:true})
        },1000);
        
    } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to send reset link')
        localStorage.removeItem("resetToken");
    }
}

    return (
        <div className="flex min-h-screen w-full items-center justify-center bg-[#f8faf7] px-4">
            <form
                className="flex w-full max-w-100 flex-col rounded-lg border border-gray-200 bg-ternary px-7 py-8 shadow-sm"
                onSubmit={handleSubmit(onSubmit)}
                noValidate
            >
                <h1 className="text-center text-3xl font-semibold text-gray-900">
                    Forgot password?
                </h1>

                <p className="mb-8 mt-2 text-center text-sm text-gray-500">
                    Enter your email to reset your password
                </p>

                {message && (
                    <p role="status" className="mb-4 text-center text-sm text-green-700">
                        {message}
                    </p>
                )}

                {error && (
                    <p role="alert" className="mb-4 text-center text-sm text-red-600">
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

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="mt-6 w-full cursor-pointer rounded bg-primary py-3 text-sm font-medium text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isSubmitting ? "Sending..." : "Send Reset Link"}
                </button>

                <p className="mt-7 text-center text-sm text-gray-500">
                    Remember your password?{" "}
                    <Link to="/login" className="ml-1 text-primary hover:underline">
                        Sign in
                    </Link>
                </p>
            </form>
        </div>
    )
}