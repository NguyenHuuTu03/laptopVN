import ClientLayout from "../layouts/client/ClientLayout";
import AdminLayout from "../layouts/admin/AdminLayout";
import Cart from "../pages/client/Cart/Cart";
import Checkout from "../pages/client/Checkout/Checkout";
import Home from "../pages/client/Home/Home";
import OrderDetail from "../pages/client/Orders/OrderDetail/OrderDetail";
import PaymentResult from "../pages/client/PaymentResult/PaymentResult";
import ProductDetail from "../pages/client/Products/ProductDetail/ProductDetail";
import ProductList from "../pages/client/Products/ProductList/ProductList";
import ForgotPassword from "../pages/client/Users/ForgotPassword/ForgotPassword";
import Login from "../pages/client/Users/Login/Login";
import Profile from "../pages/client/Users/Profile/Profile";
import Register from "../pages/client/Users/Register/Register";
import ResetPassword from "../pages/client/Users/ResetPassword/ResetPassword";
import VerifyOTP from "../pages/client/Users/VerifyOTP/VerifyOTP";
import PrivateRoute from "./PrivateRoute";
import LoginAdmin from "../pages/admin/Auth/LoginAdmin/LoginAdmin";
import ProductView from "../pages/admin/Products/ProductView/ProductView";
import Dashboard from "../pages/admin/Dashboard/Dashboard";
import OrderView from "../pages/admin/Orders/OrderView/OrderView";
import RoleList from "../pages/admin/Roles/RoleView/RoleView";
import Setting from "../pages/admin/Setting/Setting";
import CategoryView from "../pages/admin/Categories/CategoryView/CategoryView";
import BrandView from "../pages/admin/Brands/BrandView/BrandView";
import UserView from "../pages/admin/Users/UserView/UserView";
import CouponView from "../pages/admin/Coupons/CouponView/CouponView";
import RoleCreate from "../pages/admin/Roles/RoleCreate/RoleCreate";
import RoleEdit from "../pages/admin/Roles/RoleEdit/RoleEdit";
import OrderShipDetail from "../pages/admin/Shipper/OrderShipDetail/OrderShipDetail";
import OrderAdminDetail from "../pages/admin/Orders/OrderDetail/OrderDetail";
import UserCreate from "../pages/admin/Users/UserCreate/UserCreate";
import UserEdit from "../pages/admin/Users/UserEdit/UserEdit";
import CouponCreate from "../pages/admin/Coupons/CouponCreate/CouponCreate";
import CouponEdit from "../pages/admin/Coupons/CouponEdit/CouponEdit";
import BrandCreate from "../pages/admin/Brands/BrandCreate/BrandCreate";
import BrandEdit from "../pages/admin/Brands/BrandEdit/BrandEdit";
import CategoryCreate from "../pages/admin/Categories/CategoryCreate/CategoryCreate";
import CategoryEdit from "../pages/admin/Categories/CategoryEdit/CategoryEdit";
import ProductCreate from "../pages/admin/Products/ProductCreate/ProductCreate";
import ProductEdit from "../pages/admin/Products/ProductEdit/ProductEdit";
import AdminProfile from "../pages/admin/Account/Profile/Profile";
import OrderShip from "../pages/admin/Shipper/OrderShip/OrderShip";
import PermissionRoute from "./PermissionRoute";
import AdminRedirect from "./AdminRedirect";
import ShipperDashboard from "../pages/admin/Dashboard/ShipperDashboard/ShipperDashboard";
import DeliveryDashboard from "../pages/admin/Dashboard/DeliveryDashboard/DeliveryDashboard";
const protect = (permission, route) => ({
  element: <PermissionRoute permission={permission} />,
  children: [route],
});

export const routes = [
  {
    path: "/",
    element: <ClientLayout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/collections/:slug", element: <ProductList /> },
      {
        path: "/products",
        children: [
          { path: "", element: <ProductList /> },
          { path: ":slugProduct", element: <ProductDetail /> },
        ],
      },
      {
        path: "/users",
        children: [
          { path: "login", element: <Login /> },
          { path: "register", element: <Register /> },

          { path: "forgot-password", element: <ForgotPassword /> },
          { path: "verify-otp", element: <VerifyOTP /> },
          { path: "reset-password", element: <ResetPassword /> },
        ],
      },
      { path: "/cart", element: <Cart /> },
      {
        element: <PrivateRoute />,
        children: [
          { path: "/users/profile", element: <Profile /> },
          { path: "/users/change-password", element: <Profile /> },
          { path: "/checkout", element: <Checkout /> },
          {
            path: "/orders",
            children: [
              { path: "", element: <Profile /> },
              { path: "success/:orderCode", element: <PaymentResult /> },
              { path: "payment-result/:orderCode", element: <PaymentResult /> },
              { path: ":orderCode", element: <OrderDetail /> },
            ],
          },
        ],
      },
    ],
  },
  {
    path: "/admin",
    children: [
      {
        path: "auth",
        children: [
          {
            path: "login",
            element: <LoginAdmin />,
          },
        ],
      },
      {
        element: <AdminLayout />,
        children: [
          {
            path: "",
            element: <AdminRedirect />,
          },
          protect("dashboard-view", {
            path: "dashboard",
            element: <Dashboard />,
          }),
          protect("dashboard-view", {
            path: "delivery-dashboard",
            element: <DeliveryDashboard />,
          }),
          protect("dashboard-view", {
            path: "shipper/dashboard",
            element: <ShipperDashboard />,
          }),
          {
            path: "products",
            children: [
              protect("product-view", {
                path: "",
                element: <ProductView />,
              }),
              protect("product-create", {
                path: "create",
                element: <ProductCreate />,
              }),
              protect("product-edit", {
                path: "edit/:productId",
                element: <ProductEdit />,
              }),
            ],
          },
          {
            path: "categories",
            children: [
              protect("category-view", {
                path: "",
                element: <CategoryView />,
              }),
              protect("category-create", {
                path: "create",
                element: <CategoryCreate />,
              }),
              protect("category-edit", {
                path: "edit/:categoryId",
                element: <CategoryEdit />,
              }),
            ],
          },
          {
            path: "brands",
            children: [
              protect("brand-view", {
                path: "",
                element: <BrandView />,
              }),
              protect("brand-create", {
                path: "create",
                element: <BrandCreate />,
              }),
              protect("brand-edit", {
                path: "edit/:brandId",
                element: <BrandEdit />,
              }),
            ],
          },
          {
            path: "orders",

            children: [
              protect("order-view", {
                path: "",
                element: <OrderView />,
              }),
              protect("order-view", {
                path: ":orderId",
                element: <OrderAdminDetail />,
              }),
            ],
          },
          {
            path: "users",
            children: [
              protect("user-view", {
                path: "",
                element: <UserView />,
              }),
              protect("user-create", {
                path: "create",
                element: <UserCreate />,
              }),
              protect("user-edit", {
                path: "edit/:userId",
                element: <UserEdit />,
              }),
            ],
          },
          {
            path: "coupons",
            children: [
              protect("coupon-view", {
                path: "",
                element: <CouponView />,
              }),
              protect("coupon-create", {
                path: "create",
                element: <CouponCreate />,
              }),
              protect("coupon-edit", {
                path: "edit/:couponId",
                element: <CouponEdit />,
              }),
            ],
          },
          {
            path: "shipper",
            children: [
              protect("shipper-view", {
                path: "",
                element: <OrderShip />,
              }),
              protect("shipper-view", {
                path: "orders/:orderId",
                element: <OrderShipDetail />,
              }),
            ],
          },
          {
            path: "roles",
            children: [
              protect("role-view", {
                path: "",
                element: <RoleList />,
              }),
              protect("role-create", {
                path: "create",
                element: <RoleCreate />,
              }),
              protect("role-edit", {
                path: "edit/:roleId",
                element: <RoleEdit />,
              }),
            ],
          },

          protect("setting-edit", {
            path: "settings",
            element: <Setting />,
          }),

          {
            path: "account",
            children: [
              {
                path: "profile",
                element: <AdminProfile />,
              },
            ],
          },
        ],
      },
    ],
  },
];
