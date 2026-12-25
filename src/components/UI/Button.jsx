const variants = {
  primary: "bg-primary text-white hover:bg-primary/85",
  secondary: "bg-secondary text-black/60 hover:bg-ternary hover:text-black",
  outline: "border border-primary/15 text-primary hover:bg-secondary",
  ghost: "text-primary/60 hover:bg-secondary hover:text-primary",
}

export default function Button({
  variant = "primary",
  type = "button",
  className = "",
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 items-center justify-center rounded-full px-6 text-sm font-medium cursor-pointer transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}