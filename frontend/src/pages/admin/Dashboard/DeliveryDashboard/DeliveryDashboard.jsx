import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Col, Row, Select, Empty } from "antd";
import { Area } from "@ant-design/plots";

import { getDeliveryDashboard } from "../../../../services/admin/dashboard.services";
import OrderTable from "../../../../components/admin/OrderTable/OrderTable";
import ShipperTable from "../../../../components/admin/ShipperTable/ShipperTable";

import "./DeliveryDashboard.scss";

function formatNumber(value = 0) {
  return Number(value || 0).toLocaleString("vi-VN");
}

function formatMoney(value = 0) {
  return `${formatNumber(value)} đ`;
}

function DeliveryDashboard() {
  const [data, setData] = useState(null);

  const [searchParams, setSearchParams] = useSearchParams();

  const [period, setPeriod] = useState(searchParams.get("period") || "year");

  const [page, setPage] = useState(1);

  // Lấy dữ liệu thống kê giao hàng
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const result = await getDeliveryDashboard(period, page);

        if (result?.code === 200) {
          setData(result.data);
        } else {
          setData(null);
        }
      } catch (error) {
        console.log("Lỗi lấy thống kê giao hàng:", error);
        setData(null);
      }
    };

    fetchDashboard();
  }, [period, page]);

  const overview = data?.overview || {};

  const shipperPerformance = Array.isArray(data?.shipperPerformance)
    ? data.shipperPerformance.filter(Boolean)
    : [];

  const unassignedOrders = Array.isArray(data?.unassignedOrders)
    ? data.unassignedOrders.filter(Boolean)
    : [];

  const deliveryStatistics = Array.isArray(data?.deliveryStatistics)
    ? data.deliveryStatistics.filter(Boolean)
    : [];

  // Tổng đơn đang xử lý
  const processing =
    Number(overview.waiting || 0) + Number(overview.shipping || 0);

  // Thống kê tổng quan
  const statistics = [
    {
      title: "Đơn đã phân công",
      value: formatNumber(overview.totalAssigned),
      color: "blue",
    },
    {
      title: "Chưa phân công",
      value: formatNumber(overview.unassigned),
      color: "yellow",
    },
    {
      title: "Đang xử lý",
      value: formatNumber(processing),
      color: "purple",
    },
    {
      title: "Đã giao",
      value: formatNumber(overview.delivered),
      color: "green",
    },
    {
      title: "Giao thất bại",
      value: formatNumber(overview.failed),
      color: "orange",
    },
    {
      title: "Tỉ lệ giao thành công",
      value: `${Number(overview.successRate || 0).toLocaleString("vi-VN")}%`,
      color: "green",
    },
    {
      title: "Tiền COD cần đối soát",
      value: formatMoney(overview.codRevenue),
      color: "blue",
    },
  ];

  // Dữ liệu biểu đồ
  const areaData = deliveryStatistics.map((item) => ({
    label: item.label,
    value: Number(item.success || 0),
  }));

  const areaConfig = {
    height: 300,
    autoFit: true,
    data: areaData,
    xField: "label",
    yField: "value",
    shapeField: "smooth",
    style: {
      fill: "l(270) 0:#ffffff 1:#1677ff",
      fillOpacity: 0.4,
    },
    line: {
      style: {
        stroke: "#1677ff",
        lineWidth: 2.5,
      },
    },
    tooltip: {
      items: [
        {
          field: "value",
          name: "Đơn đã giao",
          valueFormatter: (value) => formatNumber(value),
        },
      ],
    },
    axis: {
      x: {
        title: false,
      },
      y: {
        title: false,
        tickCount: 5,
        labelFormatter: (value) => formatNumber(value),
        grid: {
          line: {
            style: {
              stroke: "#edf0f5",
              lineDash: [4, 4],
            },
          },
        },
      },
    },
    legend: false,
  };

  // Bảng hiệu suất shipper
  const periodLabel = {
    day: "Hôm nay",
    week: "Tuần này",
    month: "Tháng này",
    year: "Năm nay",
  };

  return (
    <div className="delivery-dashboard">
      {/* Header */}
      <div className="delivery-dashboard__header">
        <div>
          <h1>Thống kê giao hàng</h1>
        </div>

        <Select
          value={period}
          onChange={(value) => {
            setPeriod(value);
            setPage(1);
            setSearchParams({ period: value });
          }}
          options={[
            { label: "Hôm nay", value: "day" },
            { label: "Tuần này", value: "week" },
            { label: "Tháng này", value: "month" },
            { label: "Năm nay", value: "year" },
          ]}
        />
      </div>

      {!data ? (
        <div className="delivery-dashboard__empty">
          <Empty description="Chưa có dữ liệu thống kê" />
        </div>
      ) : (
        <>
          {/* Thống kê tổng quan */}
          <Row gutter={[16, 16]} className="delivery-dashboard__stats">
            {statistics.map((item) => (
              <Col xs={24} sm={12} xl={6} key={item.title}>
                <div className={`delivery-stat-card ${item.color}`}>
                  <span>{item.title}</span>
                  <strong>{item.value}</strong>
                </div>
              </Col>
            ))}
          </Row>

          {/* Biểu đồ và hiệu suất shipper */}
          <Row gutter={[16, 16]} className="delivery-dashboard__overview">
            <Col xs={24} xl={16}>
              <div className="delivery-dashboard__card delivery-dashboard__chart">
                <div className="delivery-dashboard__card-header">
                  <h3>Đơn giao thành công</h3>
                  <span>{periodLabel[period]}</span>
                </div>

                {areaData.length > 0 ? (
                  <Area {...areaConfig} />
                ) : (
                  <Empty description="Chưa có dữ liệu" />
                )}
              </div>
            </Col>

            <Col xs={24} xl={8}>
              <div className="delivery-dashboard__card delivery-dashboard__performance">
                <div className="delivery-dashboard__card-header">
                  <h3>Hiệu suất từng shipper</h3>
                </div>

                {shipperPerformance.length > 0 ? (
                  <>
                    <div className="delivery-dashboard__performance-list">
                      {shipperPerformance.slice(0, 5).map((shipper) => {
                        const total = Number(shipper.total || 0);

                        const success =
                          total > 0
                            ? (Number(shipper.success || 0) / total) * 100
                            : 0;

                        const failure =
                          total > 0
                            ? (Number(shipper.failure || 0) / total) * 100
                            : 0;

                        const processingPercent =
                          total > 0
                            ? (Number(shipper.processing || 0) / total) * 100
                            : 0;

                        return (
                          <div
                            className="delivery-dashboard__performance-item"
                            key={shipper._id}
                          >
                            <span className="delivery-dashboard__shipper-name">
                              {shipper.fullName || "Chưa cập nhật"}
                            </span>

                            <div className="delivery-dashboard__progress">
                              <div
                                className="delivery-dashboard__progress-success"
                                style={{ width: `${success}%` }}
                              />

                              <div
                                className="delivery-dashboard__progress-failure"
                                style={{ width: `${failure}%` }}
                              />

                              <div
                                className="delivery-dashboard__progress-processing"
                                style={{ width: `${processingPercent}%` }}
                              />
                            </div>

                            <span className="delivery-dashboard__total">
                              {formatNumber(total)}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="delivery-dashboard__legend">
                      <span>
                        <i className="success" />
                        Đã giao
                      </span>

                      <span>
                        <i className="failure" />
                        Thất bại
                      </span>

                      <span>
                        <i className="processing" />
                        Đang xử lý
                      </span>
                    </div>
                  </>
                ) : (
                  <Empty description="Chưa có dữ liệu shipper" />
                )}
              </div>
            </Col>
          </Row>

          {/* Bảng đối soát shipper */}
          <div className="delivery-dashboard__card delivery-dashboard__table">
            <div className="delivery-dashboard__card-header">
              <h3>Bảng đối soát shipper</h3>
            </div>

            {shipperPerformance.length > 0 ? (
              <ShipperTable data={shipperPerformance} />
            ) : (
              <Empty description="Chưa có dữ liệu shipper" />
            )}
          </div>

          <div className="delivery-dashboard__card delivery-dashboard__table">
            <div className="delivery-dashboard__card-header">
              <h3>Đơn đã xác nhận, chưa phân công</h3>
            </div>

            <OrderTable
              data={unassignedOrders}
              pagination={data?.unassignedPagination}
              onPageChange={(currentPage) => setPage(currentPage)}
            />
          </div>
        </>
      )}
    </div>
  );
}

export default DeliveryDashboard;
