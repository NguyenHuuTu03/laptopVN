import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

function AdminRedirect() {
  const { user, checked } = useSelector((state) => state.authReducer.admin);

  if (!checked) {
    return null;
  }

  const permissions = user?.role?.permissions || [];
  const roleSlug = user?.role?.slug;

  if (permissions.includes("dashboard-view")) {
    if (roleSlug === "shipper") {
      return <Navigate to="/admin/shipper/dashboard" replace />;
    }

    return <Navigate to="/admin/dashboard" replace />;
  }

  const accessibleRoutes = [
    { permission: "dashboard-view", path: "/admin/dashboard" },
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
