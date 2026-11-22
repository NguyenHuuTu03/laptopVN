import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { Spin } from "antd";

function PermissionRoute({ permission }) {
  const { user, checked } = useSelector((state) => state.authReducer.admin);

  if (!checked) {
    return <Spin fullscreen />;
  }

  if (!user?.role?.permissions?.includes(permission)) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}

export default PermissionRoute;
