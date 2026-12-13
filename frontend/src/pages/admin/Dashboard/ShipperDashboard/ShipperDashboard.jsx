import { Col, Row, Select } from "antd";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Area, Pie } from "@ant-design/plots";
import { getDashboard } from "../../../../services/admin/shipper.services";

import "./ShipperDashboard.scss";
import RecentOrder from "../../../../components/admin/RecentOrder/RecentOrder";

function ShipperDashboard() {
  const [data, setData] = useState(null);

  const [searchParams, setSearchParams] = useSearchParams();

  const [period, setPeriod] = useState(searchParams.get("period") || "year");

  useEffect(() => {
    const fetchData = async () => {
      const result = await getDashboard(period);

      if (result.code === 200) {
        setData(result.data);
      }
    };

    fetchData();
  }, [period]);

  const overview = data?.overview || {};

  const deliveryData = (data?.deliveryStatistics || []).reduce(
    (result, item) => {
      result.push(
        { label: item.label, count: item.success, type: "Đã giao" },
        { label: item.label, count: item.failure, type: "Thất bại" },
        { label: item.label, count: item.waiting, type: "Chờ giao" },
        { label: item.label, count: item.shipping, type: "Đang giao" },
      );

      return result;
    },
    [],
  );

  const deliveryConfig = {
    height: 330,
    autoFit: true,
    data: deliveryData,
    xField: "label",
    yField: "count",
    colorField: "type",
    shapeField: "smooth",

    scale: {
      color: {
        domain: ["Đã giao", "Thất bại", "Chờ giao", "Đang giao"],
        range: ["#52c41a", "#ff4d4f", "#faad14", "#722ed1"],
      },
    },

    tooltip: {
      title: "label",
    },

    axis: {
      x: {
        title: false,
      },
      y: {
        title: false,
        min: 0,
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

    legend: {
      color: {
        position: "bottom",
      },
    },
  };

  const statusConfig = {
    height: 330,
    autoFit: true,
    data: data?.orderStatus || [],
    angleField: "count",
    colorField: "status",

    scale: {
      color: {
        domain: ["Chờ giao", "Đang giao", "Đã giao", "Thất bại"],
        range: ["#faad14", "#722ed1", "#52c41a", "#ff4d4f"],
      },
    },

    innerRadius: 0.65,

    legend: {
      color: {
        position: "bottom",
      },
    },

    tooltip: {
      items: [
        {
          field: "count",
          name: "Số đơn",
        },
      ],
    },
  };

  const getChartTitle = () => {
    switch (period) {
      case "day":
        return "Thống kê đơn hàng theo giờ";
      case "week":
        return "Thống kê đơn hàng theo ngày trong tuần";
      case "month":
        return "Thống kê đơn hàng theo ngày trong tháng";
      case "year":
        return "Thống kê đơn hàng theo tháng trong năm";
      default:
        return "Thống kê đơn hàng";
    }
  };

  return (
    <div className="shipper-dashboard">
      <div className="shipper-dashboard-header">
        <div className="shipper-dashboard-header__content">
          <h1>Thống kê giao hàng</h1>
        </div>

        <Select
          value={period}
          onChange={(value) => {
            setPeriod(value);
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

      <div className="shipper-dashboard-main">
        {/* Các thẻ thống kê */}
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} xl={6}>
            <div className="shipper-stat-card blue">
              <span>Đơn được phân công</span>
              <strong>{overview.totalAssigned || 0}</strong>
            </div>
          </Col>

          <Col xs={24} sm={12} xl={6}>
            <div className="shipper-stat-card yellow">
              <span>Chờ giao</span>
              <strong>{overview.waiting || 0}</strong>
            </div>
          </Col>

          <Col xs={24} sm={12} xl={6}>
            <div className="shipper-stat-card purple">
              <span>Đang giao</span>
              <strong>{overview.shipping || 0}</strong>
            </div>
          </Col>

          <Col xs={24} sm={12} xl={6}>
            <div className="shipper-stat-card green">
              <span>Đã giao</span>
              <strong>{overview.delivered || 0}</strong>
            </div>
          </Col>

          <Col xs={24} sm={12} xl={6}>
            <div className="shipper-stat-card orange">
              <span>Giao thất bại</span>
              <strong>{overview.failed || 0}</strong>
            </div>
          </Col>

          <Col xs={24} sm={12} xl={6}>
            <div className="shipper-stat-card green">
              <span>Tỉ lệ giao thành công</span>
              <strong>{overview.successRate || 0}%</strong>
            </div>
          </Col>

          <Col xs={24} sm={12} xl={6}>
            <div className="shipper-stat-card blue">
              <span>Tiền COD đã thu</span>
              <strong>
                {Number(overview.codRevenue || 0).toLocaleString("vi-VN")}đ
              </strong>
            </div>
          </Col>
        </Row>

        {/* Biểu đồ */}
        <Row gutter={[16, 16]}>
          <Col xs={24} xl={16}>
            <div className="shipper-dashboard-chart">
              <h3>{getChartTitle()}</h3>
              <Area {...deliveryConfig} />
            </div>
          </Col>

          <Col xs={24} xl={8}>
            <div className="shipper-dashboard-chart">
              <h3>Đơn hàng theo trạng thái</h3>
              <Pie {...statusConfig} />
            </div>
          </Col>
        </Row>
        {/* Thanh toán và tiến độ hôm nay */}
        <Row gutter={[16, 16]}>
          <Col xs={24} xl={16}>
            <div className="shipper-dashboard-payment">
              <h3>Thanh toán của đơn đã giao</h3>

              {(() => {
                const cod = data?.paymentStatistics?.cod || {};
                const online = data?.paymentStatistics?.online || {};

                const maxAmount = Math.max(
                  cod.amount || 0,
                  online.amount || 0,
                  1,
                );

                return (
                  <>
                    <div className="payment-item">
                      <span className="payment-item__label">
                        COD ({cod.count || 0} đơn)
                      </span>

                      <div className="payment-item__progress">
                        <div
                          className="payment-item__bar cod"
                          style={{
                            width: `${((cod.amount || 0) / maxAmount) * 100}%`,
                          }}
                        />
                      </div>

                      <span className="payment-item__amount">
                        {Number(cod.amount || 0).toLocaleString("vi-VN")} đ
                      </span>
                    </div>

                    <div className="payment-item">
                      <span className="payment-item__label">
                        Online ({online.count || 0} đơn)
                      </span>

                      <div className="payment-item__progress">
                        <div
                          className="payment-item__bar online"
                          style={{
                            width: `${((online.amount || 0) / maxAmount) * 100}%`,
                          }}
                        />
                      </div>

                      <span className="payment-item__amount">
                        {Number(online.amount || 0).toLocaleString("vi-VN")} đ
                      </span>
                    </div>
                  </>
                );
              })()}

              <p className="payment-note">
                COD: Shipper thu tiền mặt và nộp lại cho cửa hàng. Online: Khách
                đã thanh toán trước.
              </p>
            </div>
          </Col>

          <Col xs={24} xl={8}>
            <div className="shipper-dashboard-progress">
              <h3>Tiến độ hôm nay</h3>

              <div className="progress-number">
                {data?.todayProgress?.completed || 0}
                {" / "}
                {data?.todayProgress?.total || 0}
              </div>

              <div className="progress-label">đơn đã xử lý xong</div>

              <div className="today-progress-bar">
                <div
                  className="today-progress-bar__value"
                  style={{
                    width: `${
                      data?.todayProgress?.total
                        ? (data.todayProgress.completed /
                            data.todayProgress.total) *
                          100
                        : 0
                    }%`,
                  }}
                />
              </div>

              <p className="progress-note">
                Còn {data?.todayProgress?.remaining || 0} đơn cần xử lý trong
                hôm nay.
              </p>
            </div>
          </Col>
        </Row>
        <Row gutter={[16, 16]}>
          <Col xs={24}>
            <div className="dashboard-cart">
              <h3>Đơn hàng được phân công gần đây</h3>
              <RecentOrder data={data?.recentOrders} type="shipper" />
            </div>
          </Col>
        </Row>
      </div>
    </div>
  );
}

export default ShipperDashboard;
