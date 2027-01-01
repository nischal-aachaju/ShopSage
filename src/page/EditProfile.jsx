import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { UserRound } from "lucide-react";
import { toast } from "react-toastify";
import { getMerchantById, updateMerchantById, updateProfileImage } from "../api/merchant";
import { LOGIN_ROUTE, PROFILE_ROUTE } from "../constants/routes";
import { getCurrentUserId, normalizeUser } from "../utils/user";

const inputClass = "w-full rounded border border-gray-300 bg-white px-3.5 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary";
const provinces = ["Koshi", "Madhesh", "Bagmati", "Gandaki", "Lumbini", "Karnali", "Sudurpashchim"];

export default function EditProfile() {
  const navigate = useNavigate();
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileImageUrl, setProfileImageUrl] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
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
      .then((response) => {
        const user = normalizeUser(response);
        reset(user);
        setProfileImageUrl(user.profileImageUrl);
      })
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

  const onUploadImage = async (event) => {
    event.preventDefault();
    if (!imageFile || !userId) return;

    setUploadingImage(true);
    try {
      await updateProfileImage(imageFile);
      const updatedUser = normalizeUser(await getMerchantById(userId));
      setProfileImageUrl(updatedUser.profileImageUrl);
      setImageFile(null);
      window.dispatchEvent(new Event("shopsage:profile-updated"));
      toast.success("Profile image updated successfully.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not upload your profile image.");
    } finally {
      setUploadingImage(false);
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
        <section aria-labelledby="profile-image-heading" className="flex flex-col gap-4 border-b border-gray-100 pb-5 sm:flex-row sm:items-center">
          <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-100 text-gray-500">
            {profileImageUrl ? (
              <img src={profileImageUrl} alt="Profile preview" className="size-full object-cover" onError={() => setProfileImageUrl("")} />
            ) : (
              <UserRound size={28} aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h2 id="profile-image-heading" className="text-sm font-semibold text-gray-900">Profile image</h2>
            <p className="mt-1 text-xs text-gray-500">Choose an image file to update your profile photo.</p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                type="file"
                accept="image/*"
                aria-label="Choose profile image"
                onChange={(event) => setImageFile(event.target.files?.[0] || null)}
                className="min-w-0 text-sm text-gray-600 file:mr-3 file:rounded file:border-0 file:bg-gray-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-gray-800 hover:file:bg-gray-200"
              />
              <button
                type="button"
                onClick={onUploadImage}
                disabled={!imageFile || uploadingImage}
                className="rounded bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {uploadingImage ? "Uploading…" : "Upload image"}
              </button>
            </div>
          </div>
        </section>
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
