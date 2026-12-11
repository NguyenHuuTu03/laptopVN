import { notification, Popconfirm, Table } from "antd";
import "./UserTable.scss";
import {
  changeStatus,
  removeUser,
} from "../../../services/admin/user.services";

import "./UserTable.scss";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { checkPermission } from "../../../helpers/permission";

function UserTable({
  data = [],
  pagination,
  onPageChange,
  onReload,
  currentId,
}) {
  const { user } = useSelector((state) => state.authReducer.admin);
  const canUpdate = checkPermission(user, "user-update");
  const canEdit = checkPermission(user, "user-edit");
  const canDelete = checkPermission(user, "user-delete");

  const formatStatus = (status) => {
    switch (status) {
      case "active":
        return {
          text: "Hoạt động",
          className: "active",
        };
      case "inactive":
        return {
          text: "Dừng hoạt động",
          className: "inactive",
        };
    }
  };

  const handleChangeStatus = async (record) => {
    const newStatus = record.status === "active" ? "inactive" : "active";

    const result = await changeStatus(record._id, newStatus);

    if (result.code === 200) {
      notification.success({
        title: result.message,
      });

      onReload();
    } else {
      notification.error({
        title: result.message,
      });
    }
  };

  const handleRemove = async (record) => {
    const result = await removeUser(record._id);
    if (result.code === 200) {
      notification.success({
        title: result.message,
      });
      onReload();
    } else {
      notification.error({
        title: result.message,
      });
    }
  };

  const canEditUser = (record) => {
    if (record._id === currentId) {
      return false;
    }

    return true;
  };
  const canDeleteUser = (record) => {
    if (record._id === currentId) {
      return false;
    }

    return true;
  };

  const columns = [
    {
      title: "STT",
      key: "stt",
      align: "center",
      render: (_, __, index) =>
        (pagination.currentPage - 1) * pagination.limit + index + 1,
    },
    {
      title: "Ảnh",
      dataIndex: "avatar",
      key: "avatar",
      align: "center",
      render: (text, item) => (
        <img
          className="user-avatar"
          src={
            text ||
            "https://thumbs.dreamstime.com/b/default-avatar-profile-icon-vector-social-media-user-image-182145777.jpg"
          }
          alt={item.fullName}
        />
      ),
    },
    {
      title: "Họ tên",
      dataIndex: "fullName",
      align: "left",
      key: "fullName",
      render: (text) => <span className="user-fullName">{text}</span>,
    },
    {
      title: "Email",
      dataIndex: "email",
      align: "left",
      key: "email",
      render: (text) => <span className="user-email">{text}</span>,
    },
    {
      title: "Số điện thoại",
      dataIndex: "phone",
      align: "center",
      key: "phone",
      render: (text) => <span className="user-phone">{text}</span>,
    },
    {
      title: "Vai trò",
      dataIndex: "role",
      key: "role",
      align: "center",
      render: (text) => <span className="user-role">{text}</span>,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      align: "center",
      render: (status, record) => {
        const statusData = formatStatus(status);

        return (
          <span
            className={`user-status ${statusData.className}`}
            onClick={canUpdate ? () => handleChangeStatus(record) : undefined}
            style={{
              cursor: canUpdate ? "pointer" : "default",
            }}
          >
            {statusData.text}
          </span>
        );
      },
    },
    {
      title: "Thao tác",
      key: "action",
      align: "center",
      render: (_, record) => (
        <div className="user-action">
          {canEdit && canEditUser(record) && (
            <Link
              to={`/admin/users/edit/${record._id}`}
              className="user-action__edit"
              title="Chỉnh sửa"
            >
              <i className="fa-solid fa-pen-to-square"></i>
            </Link>
          )}

          {canDelete && canDeleteUser(record) && (
            <Popconfirm
              title="Xác nhận xóa người dùng"
              description={`Bạn có chắc chắn muốn xóa người dùng "${record.fullName}" không?`}
              okText="Xóa"
              cancelText="Hủy"
              okButtonProps={{ danger: true }}
              onConfirm={() => handleRemove(record)}
            >
              <button className="user-action__delete" title="Xóa">
                <i className="fa-solid fa-trash"></i>
              </button>
            </Popconfirm>
          )}
        </div>
      ),
    },
  ];

  const visibleColumns = columns.filter((column) => {
    if (column.key === "action") {
      return canEdit || canDelete;
    }

    return true;
  });

  const dataTable = data.map((item) => ({
    key: item._id,
    _id: item._id,
    avatar: item.avatar,
    fullName: item.fullName,
    email: item.email,
    phone: item.phone,
    role: item.role,
    status: item.status,
  }));

  return (
    <>
      <div className="user-table">
        <Table
          columns={visibleColumns}
          dataSource={dataTable}
          pagination={{
            current: pagination.currentPage,
            pageSize: pagination.limit,
            total: pagination.totalUsers,
            onChange: onPageChange,
          }}
        />
      </div>
    </>
  );
}
export default UserTable;
