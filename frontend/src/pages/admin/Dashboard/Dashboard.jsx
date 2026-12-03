import { Col, Row, Select } from "antd";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getDashboard } from "../../../services/admin/dashboard.services";
import { Pie, Area } from "@ant-design/plots";
import RecentOrder from "../../../components/admin/RecentOrder/RecentOrder";

import "./Dashboard.scss";
import TopProducts from "../../../components/admin/TopProducts/TopProducts";
function Dashboard() {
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
  const orderData = [
    {
      status: "Chờ xác nhận",
      count: data?.orders?.pending || 0,
    },
    {
      status: "Đã xác nhận",
      count: data?.orders?.confirmed || 0,
    },
    {
      status: "Đang giao",
      count: data?.orders?.shipping || 0,
    },
    {
      status: "Đã giao",
      count: data?.orders?.delivered || 0,
    },
    {
      status: "Đã hủy",
      count: data?.orders?.cancelled || 0,
    },
    {
      status: "Thất bại",
      count: data?.orders?.failed || 0,
    },
  ];

  const revenueData = data?.revenueByTime.map((item) => ({
    label: item.label,
    revenue: item.revenue,
  }));

  const revenueConfig = {
    height: 300,
    autoFit: true,
    data: revenueData,
    xField: "label",
    yField: "revenue",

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
          field: "revenue",
          name: "Doanh thu",
          valueFormatter: (v) => `${Number(v).toLocaleString("vi-VN")}₫`,
        },
      ],
    },

    axis: {
      x: {
        title: false,
      },
      y: {
        title: false,
        labelFormatter: (v) =>
          `${Number(v / 1000000).toLocaleString("vi-VN")}tr`,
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

  const orderConfig = {
    height: 300,
    autoFit: true,
    data: orderData,
    angleField: "count",
    colorField: "status",
    scale: {
      color: {
        range: [
          "#faad14", // Chờ xác nhận
          "#1677ff", // Đã xác nhận
          "#722ed1", // Đang giao
          "#52c41a", // Đã giao
          "#ff4d4f", // Đã hủy
          "#fa541c", // Giao hàng thất bại
        ],
      },
    },
    innerRadius: 0.6,
    legend: { color: { position: "bottom" } },
    tooltip: { items: [{ field: "count", name: "Số lượng" }] },
  };

  const getRevenueTitle = () => {
    switch (period) {
      case "day":
        return "Doanh thu theo giờ";
      case "week":
        return "Doanh thu theo ngày trong tuần";
      case "month":
        return "Doanh thu theo ngày trong tháng";
      case "year":
        return "Doanh thu theo tháng trong năm";
      default:
        return "Doanh thu";
    }
  };

  return (
    <>
      <div className="dashboard">
        <div className="dashboard-header">
          <h1>Thống kê tổng quan</h1>
          <div className="dashboard-filter">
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
        </div>
        <div className="dashboard-main">
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} xl={6}>
              <div className="dashboard-cart">
                <div className="dashboard-cart__left">
                  <i className="fa-solid fa-sun"></i>
                </div>
                <div className="dashboard-cart__right">
                  <div className="dashboard-cart__content">
                    <span>Doanh thu</span>
                    <strong>
                      {data?.overview?.totalRevenue.toLocaleString()}đ
                    </strong>
                  </div>
                </div>
              </div>
            </Col>
            <Col xs={24} sm={12} xl={6}>
              <div className="dashboard-cart">
                <div className="dashboard-cart__left">
                  <i className="fa-solid fa-user"></i>
                </div>
                <div className="dashboard-cart__right">
                  <div className="dashboard-cart__content">
                    <span>Tổng Khách hàng</span>
                    <strong>{data?.overview?.totalUser || 0}</strong>
                  </div>
                </div>
              </div>
            </Col>
            <Col xs={24} sm={12} xl={6}>
              <div className="dashboard-cart">
                <div className="dashboard-cart__left">
                  <i className="fa-solid fa-user-plus"></i>
                </div>
                <div className="dashboard-cart__right">
                  <div className="dashboard-cart__content">
                    <span>Khách hàng mới</span>
                    <strong>{data?.statistics?.newUsers || 0}</strong>
                  </div>
                </div>
              </div>
            </Col>
            <Col xs={24} sm={12} xl={6}>
              <div className="dashboard-cart">
                <div className="dashboard-cart__left">
                  <i className="fa-solid fa-receipt"></i>
                </div>
                <div className="dashboard-cart__right">
                  <div className="dashboard-cart__content">
                    <span>Số đơn hàng</span>
                    <strong>{data?.overview?.totalOrder || 0}</strong>
                  </div>
                </div>
              </div>
            </Col>
            <Col xs={24} sm={12} xl={6}>
              <div className="dashboard-cart">
                <div className="dashboard-cart__left">
                  <i className="fa-solid fa-box"></i>
                </div>
                <div className="dashboard-cart__right">
                  <div className="dashboard-cart__content">
                    <span>Sản phẩm đã bán</span>
                    <strong>{data?.overview?.totalProduct || 0}</strong>
                  </div>
                </div>
              </div>
            </Col>
          </Row>
          <Row gutter={[16, 16]}>
            <Col xs={24} xl={16}>
              <div className="dashboard-card">
                <h3>{getRevenueTitle()}</h3>
                <Area {...revenueConfig} />
              </div>
            </Col>
            <Col xs={24} xl={8}>
              <div className="dashboard-card">
                <h3>Đơn hàng theo trạng thái</h3>
                <Pie {...orderConfig} />
              </div>
            </Col>
          </Row>

          <Row gutter={[16, 16]}>
            <Col xs={24} xl={16}>
              <div className="dashboard-cart">
                <h3>Đơn hàng gần đây</h3>
                <RecentOrder data={data?.recentOrders} />
              </div>
            </Col>

            <Col xs={24} xl={8}>
              <div className="dashboard-cart">
                <h3>Sản phẩm bán chạy</h3>
                <TopProducts data={data?.topProducts} />
              </div>
            </Col>
          </Row>
        </div>
      </div>
    </>
  );
}
export default Dashboard;
