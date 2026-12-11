import { Menu } from "antd";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";

import "./SideBar.scss";

function SideBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.authReducer.admin);

  const permissions = user?.role?.permissions || [];
  const roleSlug = user?.role?.slug;

  // const menuItem = [
  //   {
  //     key:
  //       roleSlug === "shipper"
  //         ? "/admin/shipper/dashboard"
  //         : "/admin/dashboard",
  //     icon: <i className="fa-solid fa-gauge"></i>,
  //     label: "Tổng quan",
  //     permission: "dashboard-view",
  //   },
  //   {
  //     key: "/admin/products",
  //     icon: <i className="fa-solid fa-box-open"></i>,
  //     label: "Sản phẩm",
  //     permission: "product-view",
  //   },
  //   {
  //     key: "/admin/categories",
  //     icon: <i className="fa-solid fa-tags"></i>,
  //     label: "Danh mục",
  //     permission: "category-view",
  //   },
  //   {
  //     key: "/admin/brands",
  //     icon: <i className="fa-solid fa-shop"></i>,
  //     label: "Thương hiệu",
  //     permission: "brand-view",
  //   },
  //   {
  //     key: "/admin/orders",
  //     icon: <i className="fa-solid fa-receipt"></i>,
  //     label: "Đơn hàng",
  //     permission: "order-view",
  //   },
  //   {
  //     key: "/admin/users",
  //     icon: <i className="fa-solid fa-users"></i>,
  //     label: "Nhân viên",
  //     permission: "user-view",
  //   },
  //   {
  //     key: "/admin/coupons",
  //     icon: <i className="fa-solid fa-tag"></i>,
  //     label: "Mã giảm",
  //     permission: "coupon-view",
  //   },
  //   {
  //     key: "/admin/shipper",
  //     icon: <i className="fa-solid fa-truck-fast"></i>,
  //     label: "Giao hàng",
  //     permission: "shipper-view",
  //   },

  //   {
  //     key: "/admin/roles",
  //     icon: <i className="fa-solid fa-user-shield"></i>,
  //     label: "Nhóm quyền",
  //     permission: "role-view",
  //   },
  //   {
  //     key: "/admin/settings",
  //     icon: <i className="fa-solid fa-gear"></i>,
  //     label: "Cài đặt chung",
  //     permission: "setting-edit",
  //   },
  // ];
  const menuItem = [
    {
      key:
        roleSlug === "shipper" ? "/admin/shipper/dashboard" : "dashboard-group",
      icon: <i className="fa-solid fa-gauge"></i>,
      label: "Thống kê",
      permission: "dashboard-view",

      ...(roleSlug !== "shipper" && {
        children: [
          {
            key: "/admin/dashboard",
            label: "Thống kê chung",
          },
          {
            key: "/admin/delivery-dashboard",
            label: "Thống kê giao hàng",
          },
        ],
      }),
    },

    {
      key: "/admin/products",
      icon: <i className="fa-solid fa-box-open"></i>,
      label: "Sản phẩm",
      permission: "product-view",
    },
    {
      key: "/admin/categories",
      icon: <i className="fa-solid fa-tags"></i>,
      label: "Danh mục",
      permission: "category-view",
    },
    {
      key: "/admin/brands",
      icon: <i className="fa-solid fa-shop"></i>,
      label: "Thương hiệu",
      permission: "brand-view",
    },
    {
      key: "/admin/orders",
      icon: <i className="fa-solid fa-receipt"></i>,
      label: "Đơn hàng",
      permission: "order-view",
    },
    {
      key: "/admin/users",
      icon: <i className="fa-solid fa-users"></i>,
      label: "Nhân viên",
      permission: "user-view",
    },
    {
      key: "/admin/coupons",
      icon: <i className="fa-solid fa-tag"></i>,
      label: "Mã giảm",
      permission: "coupon-view",
    },
    {
      key: "/admin/shipper",
      icon: <i className="fa-solid fa-truck-fast"></i>,
      label: "Giao hàng",
      permission: "shipper-view",
    },
    {
      key: "/admin/roles",
      icon: <i className="fa-solid fa-user-shield"></i>,
      label: "Nhóm quyền",
      permission: "role-view",
    },
    {
      key: "/admin/settings",
      icon: <i className="fa-solid fa-gear"></i>,
      label: "Cài đặt chung",
      permission: "setting-edit",
    },
  ];
  const visibleMenus = menuItem.filter((item) =>
    permissions.includes(item.permission),
  );

  const getSelectedKey = () => {
    const allKeys = menuItem.flatMap((item) => [
      item.key,
      ...(item.children?.map((child) => child.key) || []),
    ]);

    const matchedKey = allKeys
      .filter(
        (key) =>
          key.startsWith("/admin/") &&
          (location.pathname === key ||
            location.pathname.startsWith(`${key}/`)),
      )
      .sort((a, b) => b.length - a.length)[0];

    return matchedKey ? [matchedKey] : [];
  };

  return (
    <>
      <Menu
        mode="inline"
        items={visibleMenus}
        selectedKeys={getSelectedKey()}
        // defaultOpenKeys={isRole ? ["roles-group"] : []}
        onClick={({ key }) => navigate(key)}
        // theme={"dark"}
      />
    </>
  );
}
export default SideBar;
