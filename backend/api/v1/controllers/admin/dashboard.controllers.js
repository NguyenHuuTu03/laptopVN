const Products = require("../../../../models/product.model");
const Orders = require("../../../../models/order.model");
const OrderItems = require("../../../../models/order_item.model");
const Users = require("../../../../models/user.model");
const ProductVariants = require("../../../../models/product_variants.model");
const Roles = require("../../../../models/role.model");
const statisticHelpers = require("../../../../helpers/statistics");

//[GET] /api/admin/dashboard
module.exports.dashboard = async (req, res) => {
  try {
    const period = req.query.period;
    if (!["day", "week", "month", "year"].includes(period)) {
      return res.json({
        code: 400,
        message: "Khoảng thời gian không hợp lệ!",
      });
    }

    const { start, end } = statisticHelpers.getDateRange(period);

    const orders = await Orders.find({
      createdAt: {
        $gte: start,
        $lt: end,
      },
    }).lean();

    const deliverOrders = orders.filter(
      (order) => order.orderStatus === "DELIVERED",
    );

    const totalRevenue = deliverOrders.reduce(
      (total, order) => total + (order.totalPrice || 0),
      0,
    );

    const totalOrder = orders.filter(
      (order) => order.orderStatus !== "CANCELLED",
    ).length;

    const role = await Roles.findOne({
      deleted: false,
      status: "active",
      slug: "user",
    });

    const totalUser = await Users.countDocuments({
      deleted: false,
      status: "active",
      roleId: role._id,
    });

    const newUsers = await Users.countDocuments({
      deleted: false,
      status: "active",
      roleId: role.id,
      createdAt: {
        $gte: start,
        $lt: end,
      },
    });

    const deliverOrderIds = deliverOrders.map((order) => order._id);
    const orderItems = await OrderItems.find({
      orderId: {
        $in: deliverOrderIds,
      },
    }).lean();

    const totalProduct = orderItems.reduce(
      (total, item) => total + item.quantity,
      0,
    );

    const pending = orders.filter(
      (order) => order.orderStatus === "PENDING",
    ).length;

    const confirmed = orders.filter(
      (order) => order.orderStatus === "CONFIRMED",
    ).length;

    const shipping = orders.filter(
      (order) => order.orderStatus === "SHIPPING",
    ).length;

    const delivered = deliverOrders.length;

    const cancelled = orders.filter(
      (order) => order.orderStatus === "CANCELLED",
    ).length;
    const failed = orders.filter(
      (order) => order.orderStatus === "FAILED",
    ).length;

    let labels = [];

    if (period === "day") {
      labels = Array.from({ length: 24 }, (_, index) => index);
    } else if (period === "week") {
      labels = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(start);
        date.setDate(date.getDate() + index);
        return date;
      });
    } else if (period === "month") {
      const daysInMonth = new Date(
        start.getFullYear(),
        start.getMonth() + 1,
        0,
      ).getDate();

      labels = Array.from({ length: daysInMonth }, (_, index) => index + 1);
    } else if (period === "year") {
      labels = Array.from({ length: 12 }, (_, index) => index + 1);
    }

    const revenueByTime = labels.map((label) => {
      let revenue = 0;

      for (const order of deliverOrders) {
        const orderDate = new Date(order.createdAt);

        if (period === "day" && orderDate.getHours() === label) {
          revenue += order.totalPrice || 0;
        }

        if (
          period === "week" &&
          orderDate.toDateString() === label.toDateString()
        ) {
          revenue += order.totalPrice || 0;
        }

        if (period === "month" && orderDate.getDate() === label) {
          revenue += order.totalPrice || 0;
        }

        if (period === "year" && orderDate.getMonth() + 1 === label) {
          revenue += order.totalPrice || 0;
        }
      }

      return {
        label:
          period === "day"
            ? `${String(label).padStart(2, "0")}:00`
            : period === "week"
              ? label.toLocaleDateString("vi-VN")
              : period === "month"
                ? `${label}/${start.getMonth() + 1}`
                : `Tháng ${label}`,
        revenue,
      };
    });

    const productSoldMap = {};

    for (const item of orderItems) {
      const productId = String(item.productId);

      if (!productSoldMap[productId]) {
        productSoldMap[productId] = 0;
      }

      productSoldMap[productId] += item.quantity || 0;
    }

    const topProductIds = Object.keys(productSoldMap)
      .sort((a, b) => productSoldMap[b] - productSoldMap[a])
      .slice(0, 5);

    const topProductList = topProductIds.length
      ? await Products.find({
          _id: {
            $in: topProductIds,
          },
          deleted: false,
          status: "active",
        }).lean()
      : [];

    const topProducts = topProductList
      .map((product) => ({
        ...product,
        sold: productSoldMap[String(product._id)] || 0,
      }))
      .sort((a, b) => b.sold - a.sold);

    const recentOrders = await Orders.find({
      createdAt: {
        $gte: start,
        $lt: end,
      },
      orderStatus: {
        $ne: "CANCELLED",
      },
    })
      .sort({
        createdAt: -1,
      })
      .limit(7)
      .lean();

    res.json({
      code: 200,
      message: "Thành công!",
      data: {
        overview: {
          totalProduct,
          totalUser,
          totalOrder,
          totalRevenue,
        },

        orders: {
          pending,
          confirmed,
          shipping,
          delivered,
          cancelled,
        },

        statistics: {
          period,
          totalRevenue,
          totalOrder,
          newUsers,
          totalSold: totalProduct,
        },

        revenueByTime,
        topProducts,
        recentOrders,
      },
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: 500,
      message: "Thất bại!",
    });
  }
};

// [GET] /api/admin/dashboard/delivery
module.exports.deliveryDashboard = async (req, res) => {
  try {
    const period = req.query.period;

    if (!["day", "week", "month", "year"].includes(period)) {
      return res.json({
        code: 400,
        message: "Khoảng thời gian không hợp lệ!",
      });
    }
    const { start, end } = statisticHelpers.getDateRange(period);
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Number(req.query.limit) || 5);
    const skip = (page - 1) * limit;

    const assignedOrders = await Orders.find({
      assignedAt: {
        $gte: start,
        $lt: end,
      },
      shipperId: {
        $exists: true,
        $nin: [null, ""],
      },
    })
      .sort({ assignedAt: -1 })
      .lean();

    const recentOrders = assignedOrders.slice(0, 7);

    const unassignedQuery = {
      orderStatus: "CONFIRMED",
      $or: [
        { shipperId: { $exists: false } },
        { shipperId: null },
        { shipperId: "" },
      ],
    };

    const unassignedCount = await Orders.countDocuments(unassignedQuery);

    const unassignedOrders = await Orders.find(unassignedQuery)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const totalAssigned = assignedOrders.length;

    const waiting = assignedOrders.filter(
      (order) => order.orderStatus === "CONFIRMED",
    ).length;

    const shipping = assignedOrders.filter(
      (order) => order.orderStatus === "SHIPPING",
    ).length;

    const deliveredOrders = assignedOrders.filter(
      (order) => order.orderStatus === "DELIVERED",
    );

    const failedOrders = assignedOrders.filter(
      (order) => order.orderStatus === "FAILED",
    );

    const delivered = deliveredOrders.length;
    const failed = failedOrders.length;

    const successRate =
      delivered + failed > 0
        ? Number(((delivered / (delivered + failed)) * 100).toFixed(1))
        : 0;

    const codOrders = deliveredOrders.filter(
      (order) => order.paymentMethod === "COD",
    );

    const onlineOrders = deliveredOrders.filter(
      (order) => order.paymentMethod !== "COD",
    );

    const codRevenue = codOrders.reduce(
      (total, order) => total + (order.totalPrice || 0),
      0,
    );

    const onlineRevenue = onlineOrders.reduce(
      (total, order) => total + (order.totalPrice || 0),
      0,
    );

    let labels = [];

    if (period === "day") {
      labels = Array.from({ length: 24 }, (_, index) => index);
    } else if (period === "week") {
      labels = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(start);
        date.setDate(date.getDate() + index);
        return date;
      });
    } else if (period === "month") {
      const daysInMonth = new Date(
        start.getFullYear(),
        start.getMonth() + 1,
        0,
      ).getDate();

      labels = Array.from({ length: daysInMonth }, (_, index) => index + 1);
    } else if (period === "year") {
      labels = Array.from({ length: 12 }, (_, index) => index + 1);
    }

    const deliveryStatistics = labels.map((label) => {
      const item = {
        label: "",
        success: 0,
        failure: 0,
        waiting: 0,
        shipping: 0,
      };

      for (const order of assignedOrders) {
        const orderDate = new Date(order.assignedAt);

        let isMatch = false;

        if (period === "day") {
          isMatch = orderDate.getHours() === label;
        } else if (period === "week") {
          isMatch = orderDate.toDateString() === label.toDateString();
        } else if (period === "month") {
          isMatch = orderDate.getDate() === label;
        } else if (period === "year") {
          isMatch = orderDate.getMonth() + 1 === label;
        }

        if (!isMatch) continue;

        if (order.orderStatus === "DELIVERED") {
          item.success++;
        } else if (order.orderStatus === "FAILED") {
          item.failure++;
        } else if (order.orderStatus === "CONFIRMED") {
          item.waiting++;
        } else if (order.orderStatus === "SHIPPING") {
          item.shipping++;
        }
      }

      item.label =
        period === "day"
          ? `${String(label).padStart(2, "0")}:00`
          : period === "week"
            ? label.toLocaleDateString("vi-VN")
            : period === "month"
              ? `${label}/${start.getMonth() + 1}`
              : `Tháng ${label}`;

      return item;
    });

    const shipperRole = await Roles.findOne({
      deleted: false,
      status: "active",
      slug: "shipper",
    }).lean();

    let shippers = [];

    if (shipperRole) {
      shippers = await Users.find({
        deleted: false,
        status: "active",
        roleId: shipperRole._id,
      }).lean();
    }

    const shipperPerformance = shippers.map((shipper) => {
      const shipperOrders = assignedOrders.filter(
        (order) => String(order.shipperId) === String(shipper._id),
      );

      const total = shipperOrders.length;

      const success = shipperOrders.filter(
        (order) => order.orderStatus === "DELIVERED",
      ).length;

      const failure = shipperOrders.filter(
        (order) => order.orderStatus === "FAILED",
      ).length;

      const processing = shipperOrders.filter(
        (order) =>
          order.orderStatus === "CONFIRMED" || order.orderStatus === "SHIPPING",
      ).length;

      const shipperCod = shipperOrders
        .filter(
          (order) =>
            order.orderStatus === "DELIVERED" && order.paymentMethod === "COD",
        )
        .reduce((sum, order) => sum + (order.totalPrice || 0), 0);

      const rate =
        success + failure > 0
          ? Number(((success / (success + failure)) * 100).toFixed(2))
          : 0;

      return {
        _id: shipper._id,
        fullName: shipper.fullName,
        phone: shipper.phone,
        total,
        success,
        failure,
        processing,
        successRate: rate,
        codRevenue: shipperCod,
      };
    });

    shipperPerformance.sort((a, b) => b.success - a.success);

    const orderStatus = [
      {
        status: "Chờ giao",
        count: waiting,
      },
      {
        status: "Đang giao",
        count: shipping,
      },
      {
        status: "Đã giao",
        count: delivered,
      },
      {
        status: "Thất bại",
        count: failed,
      },
    ];

    res.json({
      code: 200,
      message: "Thành công!",
      data: {
        overview: {
          totalAssigned,
          unassigned: unassignedCount,
          waiting,
          shipping,
          delivered,
          failed,
          successRate,
          codRevenue,
        },

        deliveryStatistics,

        orderStatus,

        paymentStatistics: {
          cod: {
            count: codOrders.length,
            amount: codRevenue,
          },
          online: {
            count: onlineOrders.length,
            amount: onlineRevenue,
          },
        },

        shipperPerformance,

        recentOrders,

        unassignedOrders,

        unassignedPagination: {
          currentPage: page,
          limit,
          totalOrders: unassignedCount,
        },
      },
    });
  } catch (error) {
    console.log(error);

    res.json({
      code: 500,
      message: "Thất bại!",
    });
  }
};
