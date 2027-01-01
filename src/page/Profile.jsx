import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Pencil, UserRound } from "lucide-react";
import { toast } from "react-toastify";
import { getMerchantById } from "../api/merchant";
import { HOME_ROUTE, LOGIN_ROUTE, PROFILE_EDIT_ROUTE } from "../constants/routes";
import { getCurrentUserId, normalizeUser } from "../utils/user";

const details = [
  ["Email", "email"],
  ["Phone", "phone"],
];

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    const id = getCurrentUserId();
    if (!id) {
      navigate(LOGIN_ROUTE, { replace: true });
      return;
    }

    getMerchantById(id)
      .then((response) => setUser(normalizeUser(response)))
      .catch((error) => {
        toast.error(error.response?.data?.message || "Could not load your profile.");
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  if (loading) return <div className="mx-auto max-w-3xl px-4 py-16 text-center text-gray-500">Loading profile…</div>;
  if (!user) return <div className="mx-auto max-w-3xl px-4 py-16 text-center text-gray-600">Your profile could not be loaded.</div>;

  const address = [user.address.city, user.address.province].filter(Boolean).join(", ");

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <Link to={HOME_ROUTE} className="mb-6 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-black">
                <ArrowLeft size={16} aria-hidden="true" /> Continue shopping
              </Link>
      <div className="mb-8 flex items-center justify-between gap-4">
            
        <div>
          <p className="text-sm text-gray-500">Account</p>
          <h1 className="mt-1 text-3xl font-semibold text-gray-900">My profile</h1>
        </div>
        <Link
          to={PROFILE_EDIT_ROUTE}
          className="inline-flex items-center gap-2 rounded bg-primary px-4 py-2.5 text-sm font-medium text-white hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <Pencil size={16} aria-hidden="true" /> Edit profile
        </Link>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-7 flex items-center gap-4 border-b border-gray-100 pb-6">
          <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-100 text-gray-700">
            {user.profileImageUrl && !imageFailed ? (
              <img
                src={user.profileImageUrl}
                alt={`${user.name || "Profile"} profile`}
                className="aspect-square size-full rounded-full object-cover"
                onError={() => setImageFailed(true)}
              />
            ) : (
              <UserRound size={26} aria-hidden="true" />
            )}
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{user.name || "Your name"}</h2>
            <p className="mt-1 text-sm text-gray-500">Personal information</p>
          </div>
        </div>
        <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {details.map(([label, key]) => (
            <div key={key}>
              <dt className="text-sm text-gray-500">{label}</dt>
              <dd className="mt-1 wrap-break-word font-medium text-gray-900">{user[key] || "Not provided"}</dd>
            </div>
          ))}
          <div className="sm:col-span-2">
            <dt className="text-sm text-gray-500">Address</dt>
            <dd className="mt-1 font-medium text-gray-900">{address || "Not provided"}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
