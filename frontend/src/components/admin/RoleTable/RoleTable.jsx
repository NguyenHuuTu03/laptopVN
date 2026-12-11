import { notification, Popconfirm, Table } from "antd";

import "./RoleTable.scss";
import {
  changeStatus,
  removeRole,
} from "../../../services/admin/role.services";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { checkPermission } from "../../../helpers/permission";

function RoleTable({ data = [], pagination, onPageChange, onReload }) {
  const { user } = useSelector((state) => state.authReducer.admin);
  const canUpdate = checkPermission(user, "role-update");
  const canEdit = checkPermission(user, "role-edit");
  const canDelete = checkPermission(user, "role-delete");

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
    const result = await removeRole(record._id);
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

  const columns = [
    {
      title: "STT",
      key: "stt",
      align: "center",
      render: (_, __, index) =>
        (pagination.currentPage - 1) * pagination.limit + index + 1,
    },
    {
      title: "Tên vai trò",
      dataIndex: "title",
      key: "title",
      align: "left",
      render: (text) => <span className="role-name">{text}</span>,
    },

    {
      title: "Số người dùng",
      dataIndex: "userCount",
      align: "center",
      key: "userCount",
      render: (text) => <span className="role-count">{text}</span>,
    },
    {
      title: "Số quyền",
      dataIndex: "permissionCount",
      align: "center",
      key: "permissionCount",
      render: (text) => <span className="permission-count">{text}</span>,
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
            className={`role-status ${statusData.className}`}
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
        <div className="role-action">
          {canEdit && (
            <Link
              to={`/admin/roles/edit/${record._id}`}
              className="role-action__edit"
              title="Chỉnh sửa"
            >
              <i className="fa-solid fa-pen-to-square"></i>
            </Link>
          )}

          {canDelete && (
            <Popconfirm
              title="Xác nhận xóa nhóm quyền"
              description={`Bạn có chắc chắn muốn xóa nhóm quyền "${record.title}" không?`}
              okText="Xóa"
              cancelText="Hủy"
              okButtonProps={{ danger: true }}
              onConfirm={() => handleRemove(record)}
            >
              <button className="role-action__delete" title="Xóa">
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
    title: item.title,
    userCount: item.userCount,
    permissionCount: item.permissions.length,
    status: item.status,
  }));

  return (
    <>
      <div className="role-table">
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
export default RoleTable;
