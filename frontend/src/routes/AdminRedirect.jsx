import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

function AdminRedirect() {
  const { user, checked } = useSelector((state) => state.authReducer.admin);

  if (!checked) {
    return null;
  }

  if (!user) {
    return <Navigate to="/admin/auth/login" replace />;
  }

  const permissions = user?.role?.permissions || [];
  const roleSlug = user?.role?.slug;

  // Shipper có quyền dashboard
  if (roleSlug === "shipper") {
    if (permissions.includes("dashboard-view")) {
      return <Navigate to="/admin/shipper/dashboard" replace />;
    }

    if (permissions.includes("shipper-view")) {
      return <Navigate to="/admin/shipper" replace />;
    }
  }

  // Admin có quyền dashboard
  if (permissions.includes("dashboard-view")) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const accessibleRoutes = [
    { permission: "product-view", path: "/admin/products" },
    { permission: "order-view", path: "/admin/orders" },
    { permission: "category-view", path: "/admin/categories" },
    { permission: "brand-view", path: "/admin/brands" },
    { permission: "user-view", path: "/admin/users" },
    { permission: "coupon-view", path: "/admin/coupons" },
    { permission: "shipper-view", path: "/admin/shipper" },
    { permission: "role-view", path: "/admin/roles" },
    { permission: "setting-edit", path: "/admin/settings" },
  ];

  const firstRoute = accessibleRoutes.find((route) =>
    permissions.includes(route.permission),
  );

  if (!firstRoute) {
    return <Navigate to="/403" replace />;
  }

  return <Navigate to={firstRoute.path} replace />;
}

export default AdminRedirect;
