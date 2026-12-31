import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { getMerchantById, updateMerchantById } from "../api/merchant";
import { LOGIN_ROUTE, PROFILE_ROUTE } from "../constants/routes";
import { getCurrentUserId, normalizeUser } from "../utils/user";

const inputClass = "w-full rounded border border-gray-300 bg-white px-3.5 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary";
const provinces = ["Koshi", "Madhesh", "Bagmati", "Gandaki", "Lumbini", "Karnali", "Sudurpashchim"];

export default function EditProfile() {
  const navigate = useNavigate();
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { name: "", email: "", phone: "", address: { city: "", province: "" } },
  });

  useEffect(() => {
    const id = getCurrentUserId();
    if (!id) {
      navigate(LOGIN_ROUTE, { replace: true });
      return;
    }
    setUserId(id);
    getMerchantById(id)
      .then((response) => reset(normalizeUser(response)))
      .catch((error) => toast.error(error.response?.data?.message || "Could not load your profile."))
      .finally(() => setLoading(false));
  }, [navigate, reset]);

  const onSubmit = async (values) => {
    try {
      await updateMerchantById(userId, {
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        address: {
          city: values.address.city.trim(),
          province: values.address.province,
        },
      });
      window.dispatchEvent(new Event("shopsage:profile-updated"));
      toast.success("Profile updated successfully.");
      navigate(PROFILE_ROUTE, { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update your profile.");
    }
  };

  if (loading) return <div className="mx-auto max-w-2xl px-4 py-16 text-center text-gray-500">Loading profile…</div>;
  if (!userId) return null;

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <p className="text-sm text-gray-500">Account</p>
        <h1 className="mt-1 text-3xl font-semibold text-gray-900">Edit profile</h1>
        <p className="mt-2 text-sm text-gray-600">Update your name and contact information.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <Field label="Name" name="name" error={errors.name?.message}>
          <input id="name" autoComplete="name" className={inputClass} {...register("name", { required: "Name is required", validate: (value) => Boolean(value.trim()) || "Name is required" })} />
        </Field>
        <Field label="Email" name="email" error={errors.email?.message}>
          <input id="email" type="email" autoComplete="email" className={inputClass} {...register("email", {
            required: "Email is required",
            pattern: { value: /^\s*[^\s@]+@[^\s@]+\.[^\s@]+\s*$/, message: "Enter a valid email" },
          })} />
        </Field>
        <Field label="Phone" name="phone" error={errors.phone?.message}>
          <input id="phone" type="tel" autoComplete="tel" className={inputClass} {...register("phone", {
            required: "Phone is required",
            pattern: { value: /^\d{10}$/, message: "Enter a 10-digit phone number" },
          })} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="City" name="city" error={errors.address?.city?.message}>
            <input id="city" autoComplete="address-level2" className={inputClass} {...register("address.city", { required: "City is required" })} />
          </Field>
          <Field label="Province" name="province" error={errors.address?.province?.message}>
            <select id="province" autoComplete="address-level1" className={inputClass} {...register("address.province", { required: "Province is required" })}>
              <option value="">Select province</option>
              {provinces.map((province) => <option key={province} value={province}>{province}</option>)}
            </select>
          </Field>
        </div>
        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <Link to={PROFILE_ROUTE} className="rounded border border-gray-300 px-4 py-3 text-center text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</Link>
          <button type="submit" disabled={isSubmitting} className="rounded bg-primary px-5 py-3 text-sm font-medium text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60">
            {isSubmitting ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </section>
  );
}

function Field({ label, name, error, children }) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-gray-800">{label}</label>
      {children}
      {error && <p role="alert" className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
