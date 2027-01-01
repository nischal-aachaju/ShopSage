export const getCurrentUserId = () => {
  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const decoded = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const claims = JSON.parse(decoded);
    return claims.id ?? claims._id ?? claims.userId ?? claims.sub ?? null;
  } catch {
    return null;
  }
};

export const normalizeUser = (response) => {
  const user = response?.user ?? response?.data?.user ?? response?.data ?? response;
  const address = typeof user?.address === "object" && user?.address !== null ? user.address : {};

  return {
    name: user?.name ?? "",
    profileImageUrl: user?.profileImageUrl ?? user?.profileImage ?? user?.avatarUrl ?? user?.avatar ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    address: {
      city: address.city ?? "",
      province: address.province ?? "",
      line: address.address ?? address.line1 ?? address.street ?? (typeof user?.address === "string" ? user.address : ""),
    },
  };
};
