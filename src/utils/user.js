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
  return {
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    address: {
      city: user?.address?.city ?? "",
      province: user?.address?.province ?? "",
    },
  };
};
