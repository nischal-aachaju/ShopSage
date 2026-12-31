import { useState } from "react";
import { useForm, get } from "react-hook-form";
import { useNavigate, Link } from "react-router-dom";
import { register as registerUser } from "../api/auth";
import { HOME_ROUTE } from "../constants/routes";
import { toast } from "react-toastify";
import PasswordInput from "../components/UI/PasswordInput";
import { X } from "lucide-react";
const inputClass =
  "w-full rounded border border-gray-300 bg-[#f8faf7] px-3.5 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"

const provinces = [
  "Koshi",
  "Madhesh",
  "Bagmati",
  "Gandaki",
  "Lumbini",
  "Karnali",
  "Sudurpashchim",
]
export default function Register() {
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: "",
      email: "",
      address: { city: "", province: "" },
      phone: "",
      password: "",
    },
  })



  const onSubmit = async (data) => {
    setError("");

    try {
      await registerUser(data);

      navigate("/login", { replace: true });
      toast.success('Registration successful!')

    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed'
      setError(message)
      toast.error(message)
    }
  };

  const fields = [
    { name: "name", label: "Name", type: "text", required: "Name is required" },
    {
      name: "email",
      label: "Email",
      type: "email",
      required: "Email is required",
      pattern: {
        value: /^\s*[^\s@]+@[^\s@]+\.[^\s@]+\s*$/,
        message: "Enter a valid email",
      },
    },
    { name: "address.city", label: "City", type: "text", required: "City is required" },
    {
      name: "address.province",
      label: "Province",
      type: "text",
      required: "Province is required",
    },
    {
      name: "phone",
      label: "Phone",
      type: "tel",
      required: "Phone is required",
      pattern: { value: /^\d{10}$/, message: "Enter a 10-digit phone number" },
    },
    {
      name: "password",
      label: "Password",
      type: "password",
      required: "Password is required",
    },
  ]

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#f8faf7] px-4 py-8">
      <form
        className="flex relative w-full max-w-100 flex-col rounded-lg border border-gray-200 bg-ternary px-7 py-8 shadow-sm"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <button
          type="button"
          aria-label="Close registration"
          className="absolute top-4 right-4 cursor-pointer transition-all hover:bg-red-300"
          onClick={() => navigate(HOME_ROUTE)}
        >
          <X />
        </button>
        <h1 className="text-center text-3xl font-semibold text-gray-900">
          Create an account
        </h1>
        <p className="mb-8 mt-2 text-center text-sm text-gray-500">
          Enter your details to register as a merchant.
        </p>
        {error && (
          <p role="alert" className="mb-4 text-sm text-center text-red-600">
            {error}
          </p>
        )}

        {fields.map(({ name, label, type, required, pattern }, index) => {
          const field = (
            <div className="mb-4" key={name}>
              <label htmlFor={name} className="mb-1.5 block text-sm text-gray-800">
                {label}
              </label>
              {type === "password" ? (
                <PasswordInput
                  id={name}
                  placeholder={label}
                  className={inputClass}
                  aria-invalid={errors[name]?.message ? "true" : "false"}
                  {...register(name, {
                    required,
                    validate: (value) => {
                      const missing = []
                      if (value.length < 8) missing.push("at least 8 characters")
                      if (!/[A-Z]/.test(value)) missing.push("an uppercase")
                      if (!/[a-z]/.test(value)) missing.push("a lowercase")
                      if (!/\d/.test(value)) missing.push("a number")
                      if (!/[^A-Za-z0-9]/.test(value)) missing.push("a symbol")

                      const requirements = missing.length > 1
                        ? `${missing.slice(0, -1).join(", ")} and ${missing[missing.length - 1]}`
                        : missing[0]

                      return missing.length
                        ? `Password must have ${requirements}.`
                        : true
                    },
                  })}
                />
              ) : (
                <input
                  id={name}
                  type={type}
                  placeholder={label}
                  className={inputClass}
                  aria-invalid={errors[name]?.message ? "true" : "false"}
                  {...register(name, { required, pattern })}
                />
              )}
              {errors[name]?.message && (
                <p role="alert" className="mt-1 text-xs text-red-600">
                  {errors[name].message}
                </p>
              )}
            </div>
          )

          if (index === 2) {
            return (
              <div className="grid grid-cols-2 gap-4" key="address-fields">
                {field}
                {fields[index + 1] && (() => {
                  const province = fields[index + 1]
                  return (
                    <div className="mb-4" key={province.name}>
                      <label htmlFor={province.name} className="mb-1.5 block text-sm text-gray-800">
                        {province.label}
                      </label>
                      <select
                        id={province.name}
                        className={inputClass}
                        aria-invalid={get(errors, province.name) ? "true" : "false"}
                        {...register(province.name, { required: province.required })}
                      >
                        <option value="" disabled>
                          Select province
                        </option>
                        {provinces.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                      {get(errors, province.name) && (
                        <p role="alert" className="mt-1 text-xs text-red-600">
                          {get(errors, province.name).message}
                        </p>
                      )}
                    </div>
                  )
                })()}
              </div>
            )
          }
          if (index === 3) return null
          return field
        })}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 w-full cursor-pointer rounded bg-primary py-3 text-sm font-medium text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Creating account..." : "Create Account"}
        </button>

        <p className="mt-7 text-sm text-center text-gray-500">
          Already have an account?{" "}
        <Link to="/login" className="ml-1 text-primary hover:underline">
            Login
          </Link>
        </p>
      </form>

    </div>
  )
}
