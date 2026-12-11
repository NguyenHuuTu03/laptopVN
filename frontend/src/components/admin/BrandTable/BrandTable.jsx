import { notification, Popconfirm, Table } from "antd";
import "./BrandTable.scss";
import {
  changeStatus,
  removeBrand,
} from "../../../services/admin/brand.services";
import { Link } from "react-router-dom";

import { useSelector } from "react-redux";
import { checkPermission } from "../../../helpers/permission";

function BrandTable({ data = [], pagination, onPageChange, onReload }) {
  const { user } = useSelector((state) => state.authReducer.admin);
  const canUpdate = checkPermission(user, "brand-update");
  const canEdit = checkPermission(user, "brand-edit");
  const canDelete = checkPermission(user, "brand-delete");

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
    const result = await removeBrand(record._id);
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
      title: "Ảnh",
      dataIndex: "thumbnail",
      key: "thumbnail",
      align: "center",
      render: (text, item) => (
        <img className="brand-thumbnail" src={text} alt={item.title} />
      ),
    },
    {
      title: "Tên thương hiệu",
      dataIndex: "title",
      align: "center",
      key: "title",
      render: (text) => <span className="brand-title">{text}</span>,
    },
    {
      title: "Quốc gia",
      dataIndex: "country",
      align: "center",
      key: "country",
      render: (text) => <span className="brand-country">{text}</span>,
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
            className={`brand-status ${statusData.className}`}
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
        <div className="brand-action">
          {canEdit && (
            <Link
              to={`/admin/brands/edit/${record._id}`}
              className="brand-action__edit"
              title="Chỉnh sửa"
            >
              <i className="fa-solid fa-pen-to-square"></i>
            </Link>
          )}

          {canDelete && (
            <Popconfirm
              title="Xác nhận xóa thương hiệu"
              description={`Bạn có chắc chắn muốn xóa thương hiệu "${record.title}" không?`}
              okText="Xóa"
              cancelText="Hủy"
              okButtonProps={{ danger: true }}
              onConfirm={() => handleRemove(record)}
            >
              <button className="brand-action__delete" title="Xóa">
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
    thumbnail: item.thumbnail,
    title: item.title,
    country: item.country,
    status: item.status,
  }));

  return (
    <>
      <div className="brand-table">
        <Table
          columns={visibleColumns}
          dataSource={dataTable}
          pagination={{
            current: pagination.currentPage,
            pageSize: pagination.limit,
            total: pagination.totalBrands,
            onChange: onPageChange,
          }}
        />
      </div>
    </>
  );
}
export default BrandTable;
