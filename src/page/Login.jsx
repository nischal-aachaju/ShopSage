
import { useForm } from "react-hook-form"


export default function Login() {
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        defaultValues: { email: "", password: "" },
    })


    const onSubmit = (data) => console.log(data)


    return (
        // <div className=" bg- w-full h-screen flex  justify-center items-center" >

        //     <form className=" w-100 h-120 bg-ternary  rounded-2xl " onSubmit={handleSubmit(onSubmit)}>
        //         <span>Welcome back</span>
        //         <p>Please enter your details to sign in.</p>
        //         <label htmlFor="email">Email</label>
        //         <input
        //             id="email"
        //             type="email"
        //             aria-invalid={errors.email ? "true" : "false"}
        //             {...register("email", { required: "Email is required" })}
        //         />

        //          <label htmlFor="password">Email</label>
        //         <input
        //             id="password"
        //             type="password"
        //             aria-invalid={errors.password ? "true" : "false"}
        //             {...register("password", { required: "Password is required" })}
        //         />
        //         {errors.email && <p role="alert">{errors.email.message}</p>}
        //         {errors.password && <p role="alert">{errors.password.message}</p>}


        //         <button type="submit">Submit</button>
        //     </form>
        // </div>
        <div className="w-full min-h-screen flex justify-center items-center bg-[#f8faf7] px-4">
            <form
                className="w-full max-w-100 bg-ternary rounded-lg border border-gray-200 shadow-sm px-7 py-8 flex flex-col"
                onSubmit={handleSubmit(onSubmit)}
                noValidate
            >
                <h1 className="text-3xl font-semibold text-center text-gray-900">
                    Welcome back
                </h1>
                <p className="mt-2 mb-8 text-sm text-center text-gray-500">
                    Please enter your details to sign in.
                </p>

                <label htmlFor="email" className="mb-1.5 text-sm text-gray-800">
                    Email
                </label>
                <input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    className="w-full rounded border border-gray-300 bg-[#f8faf7] px-3.5 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    aria-invalid={errors.email ? "true" : "false"}
                    {...register("email", { required: "Email is required" })}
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
                    <a href="/forgot-password" className="text-primary hover:underline">
                        Forgot Password?
                    </a>
                </div>
                <input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className="w-full rounded border border-gray-300 bg-[#f8faf7] px-3.5 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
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
                    className="mt-6 w-full rounded bg-primary py-3 text-sm font-medium text-white cursor-pointer hover:opacity-90"
                >
                    Sign In
                </button>

                <p className="mt-7 text-sm text-center text-gray-500">
                    Don't have an account?{" "}
                    <a href="/register" className="ml-1 text-primary hover:underline">
                        Create an Account
                    </a>
                </p>
            </form>
        </div>
    )
}