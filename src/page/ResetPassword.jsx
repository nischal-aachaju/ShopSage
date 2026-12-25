import { useForm } from "react-hook-form"
import { Link } from "react-router-dom"
import Button from "../components/UI/Button"

export default function ResetPassword() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { email: "" },
  })

  const onSubmit = (data) => console.log(data)

  return (
    <div className="min-h-screen flex justify-center items-center bg-secondary px-4">
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="w-full max-w-sm bg-white rounded-2xl shadow-sm px-7 py-8 flex flex-col"
      >
        <h1 className="text-3xl font-bold text-center">Reset Password</h1>
        <p className="mt-2 mb-6 text-sm text-center text-black/60">
          Enter your email to regain access to your account.
        </p>

        <label htmlFor="email" className="mb-1.5 text-sm">
          Email
        </label>
        <input
          id="email"
          type="email"
          placeholder="you@example.com"
          className="w-full rounded-md border border-gray-300 bg-[#f8faf7] px-4 py-3.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          aria-invalid={errors.email ? "true" : "false"}
          {...register("email", {
            required: "Email is required",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Enter a valid email",
            },
          })}
        />
        {errors.email && (
          <p role="alert" className="mt-1 text-xs text-red-600">
            {errors.email.message}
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