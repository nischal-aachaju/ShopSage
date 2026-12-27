import { useForm } from "react-hook-form"
import { Link, useNavigate } from "react-router-dom"
import Button from "../components/UI/Button"
import { resetPassword } from "../api/auth";
import { useState } from "react";
import { LOGIN_ROUTE } from "../constants/routes";
import { toast } from "react-toastify";
import PasswordInput from "../components/UI/PasswordInput";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [message, setMessage] = useState("")
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { password: "" },
  })

  const reset_data = () => {
    const stored = JSON.parse(localStorage.getItem("resetToken"))

    if (stored?.link) {
      const { searchParams } = new URL(stored.link)
      const userId = searchParams.get("userId")
      const token = searchParams.get("token")
      return [userId, token]
    }
    return [];

  }

  const onSubmit = async (data) => {

    const [userId, token] = reset_data()
    console.log(userId, token);

    try {
      const response = await resetPassword({
        "password": `${data.password}`,
        "userId": `${userId}`,
        "token": `${token}`
      })
      setMessage(response.data.message)
      toast.success('Password reset successfully!')
      setTimeout(() => {
        navigate(LOGIN_ROUTE, { replace: true })
        localStorage.removeItem("resetToken");
      }, 500);
    }
    catch (error) {
      toast.error(error.response?.data?.message || 'Password reset failed')
      localStorage.removeItem("resetToken");
    }
  }


  return (
    <div className="min-h-screen flex justify-center items-center bg-secondary px-4">
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="w-full max-w-sm bg-white rounded-2xl shadow-sm px-7 py-8 flex flex-col"
      >
        <h1 className="text-3xl font-bold text-center">Reset Password</h1>
        <p className="mt-2 mb-6 text-sm text-center text-black/60">
          Enter your new password.
        </p>
        {message && (
          <p role="alert" className=" text-xs text-green-600">
            {message}
          </p>
        )}
        <label htmlFor="email" className="mb-1.5 text-sm">
          Password
        </label>
        <PasswordInput
          id="password"
          placeholder="******"
          className="w-full rounded-md border border-gray-300 bg-[#f8faf7] px-4 py-3.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          aria-invalid={errors.password ? "true" : "false"}
          {...register("password", {
            required: "password is required",
          })}
        />
        {errors.password && (
          <p role="alert" className="mt-1 text-xs text-red-600">
            {errors.password.message}

          </p>
        )}


        <Button
          type="submit"
          disabled={isSubmitting}
          className="mt-6 w-full min-h-14 rounded-md! font-semibold!"
        >
          {isSubmitting ? "Submitting..." : "Submit"}
        </Button>

        <Link to="/login" className="mt-5 text-sm text-center text-black/60 hover:text-primary">
          ← Back to Sign In
        </Link>
      </form>
    </div>
  )
}