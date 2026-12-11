import { notification, Popconfirm, Table } from "antd";
import "./CouponTable.scss";
import {
  changeStatus,
  removeCoupon,
} from "../../../services/admin/coupon.services";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { checkPermission } from "../../../helpers/permission";

function CouponTable({ data = [], pagination, onPageChange, onReload }) {
  const { user } = useSelector((state) => state.authReducer.admin);
  const canUpdate = checkPermission(user, "coupon-update");
  const canEdit = checkPermission(user, "coupon-edit");
  const canDelete = checkPermission(user, "coupon-delete");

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

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("vi-VN");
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
    const result = await removeCoupon(record._id);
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
      title: "Mã giảm",
      dataIndex: "code",
      key: "code",
      align: "center",
      render: (text) => <span className="coupon-code">{text}</span>,
    },
    {
      title: "Giảm giá",
      dataIndex: "discountValue",
      align: "center",
      key: "discountValue",
      render: (text, record) => {
        return record.discountType === "percent" ? (
          <span className="coupon-value">{text}%</span>
        ) : (
          <span className="coupon-value">
            {Number(text).toLocaleString("vi-VN")}₫
          </span>
        );
      },
    },
    {
      title: "Lượt dùng",
      dataIndex: "usedCount",
      align: "center",
      key: "usedCount",
      render: (text, record) => (
        <span className="coupon-used">
          {text}/{record.quantity}
        </span>
      ),
    },
    {
      title: "Hạn sử dụng",
      dataIndex: "endDate",
      align: "center",
      key: "endDate",
      render: (text) => <span className="coupon-used">{formatDate(text)}</span>,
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
            className={`coupon-status ${statusData.className}`}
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
        <div className="coupon-action">
          {canEdit && (
            <Link
              to={`/admin/coupons/edit/${record._id}`}
              className="coupon-action__edit"
              title="Chỉnh sửa"
            >
              <i className="fa-solid fa-pen-to-square"></i>
            </Link>
          )}

          {canDelete && (
            <Popconfirm
              title="Xác nhận xóa mã giảm"
              description={`Bạn có chắc chắn muốn xóa mã "${record.code}" không?`}
              okText="Xóa"
              cancelText="Hủy"
              okButtonProps={{ danger: true }}
              onConfirm={() => handleRemove(record)}
            >
              <button className="coupon-action__delete" title="Xóa">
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
    code: item.code,
    discountValue: item.discountValue,
    discountType: item.discountType,
    usedCount: item.usedCount,
    quantity: item.quantity,
    endDate: item.endDate,
    status: item.status,
  }));

  return (
    <>
      <div className="coupon-table">
        <Table
          columns={visibleColumns}
          dataSource={dataTable}
          pagination={{
            current: pagination.currentPage,
            pageSize: pagination.limit,
            total: pagination.totalCoupons,
            onChange: onPageChange,
          }}
        />
      </div>
    </>
  );
}
export default CouponTable;
