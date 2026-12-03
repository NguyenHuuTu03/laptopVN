import { Table, Tag } from "antd";
import "./ShipperTable.scss";

function ShipperTable({ data = [] }) {
  const formatNumber = (value = 0) => {
    return Number(value || 0).toLocaleString("vi-VN");
  };

  const formatMoney = (value = 0) => {
    return `${formatNumber(value)} đ`;
  };

  const columns = [
    {
      title: "STT",
      key: "stt",
      align: "center",
      width: 70,
      render: (_, __, index) => index + 1,
    },
    {
      title: "Shipper",
      dataIndex: "fullName",
      key: "fullName",
      align: "left",
      render: (text) => (
        <span className="shipper-table__name">{text || "Chưa cập nhật"}</span>
      ),
    },
    {
      title: "Số điện thoại",
      dataIndex: "phone",
      key: "phone",
      align: "center",
      render: (text) => (
        <span className="shipper-table__phone">{text || "Chưa cập nhật"}</span>
      ),
    },
    {
      title: "Được giao",
      dataIndex: "total",
      key: "total",
      align: "center",
      render: (value) => (
        <span className="shipper-table__total">{formatNumber(value)}</span>
      ),
    },
    {
      title: "Đã giao",
      dataIndex: "success",
      key: "success",
      align: "center",
      render: (value) => (
        <span className="shipper-table__success">{formatNumber(value)}</span>
      ),
    },
    {
      title: "Thất bại",
      dataIndex: "failure",
      key: "failure",
      align: "center",
      render: (value) => (
        <span className="shipper-table__failure">{formatNumber(value)}</span>
      ),
    },
    {
      title: "Đang xử lý",
      dataIndex: "processing",
      key: "processing",
      align: "center",
      render: (value) => (
        <span className="shipper-table__processing">{formatNumber(value)}</span>
      ),
    },
    {
      title: "Tỉ lệ thành công",
      dataIndex: "successRate",
      key: "successRate",
      align: "center",
      render: (value) => {
        const rate = Number(value || 0);

        return (
          <Tag
            color={rate >= 90 ? "success" : rate >= 70 ? "warning" : "error"}
          >
            {formatNumber(rate)}%
          </Tag>
        );
      },
    },
    {
      title: "COD đã thu",
      dataIndex: "codRevenue",
      key: "codRevenue",
      align: "right",
      render: (value) => (
        <span className="shipper-table__money">{formatMoney(value)}</span>
      ),
    },
  ];

  const dataTable = data.map((item) => ({
    ...item,
    key: item._id,
  }));

  return (
    <div className="shipper-table">
      <Table
        columns={columns}
        dataSource={dataTable}
        pagination={false}
        scroll={{ x: 1000 }}
      />
    </div>
  );
}

export default ShipperTable;
