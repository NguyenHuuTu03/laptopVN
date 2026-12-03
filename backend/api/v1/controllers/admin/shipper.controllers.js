const Orders = require("../../../../models/order.model");
const OrderItems = require("../../../../models/order_item.model");
const Products = require("../../../../models/product.model");
const ProductVariants = require("../../../../models/product_variants.model");
const Coupons = require("../../../../models/coupon.model");
const Users = require("../../../../models/user.model");
const Roles = require("../../../../models/role.model");
const statisticHelpers = require("../../../../helpers/statistics");

//[GET] /api/shipper/orders
module.exports.orders = async (req, res) => {
  try {
    const shipperId = req.userId;
    let find = { shipperId: shipperId };

    //search
    if (req.query.keyword) {
      find.shippingPhone = req.query.keyword;
    }
    //search

    //filter
    if (req.query.orderStatus) {
      find.orderStatus = req.query.orderStatus;
    }
    if (req.query.paymentMethod) {
      find.paymentMethod = req.query.paymentMethod;
    }
    //filter

    //pagination
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.max(Number(req.query.limit) || 10, 1);

    const skip = (page - 1) * limit;

    const totalOrders = await Orders.countDocuments(find);

    const totalPages = Math.ceil(totalOrders / limit);
    //pagination
    const orders = await Orders.find(find)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    res.json({
      code: 200,
      message: "Thành công!",
      data: {
        orders,
        pagination: {
          currentPage: page,
          limit: limit,
          totalOrders,
          totalPages,
        },
      },
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: 500,
      message: "Thất bại",
    });
  }
};

//[PATCH] /api/shipper/:orderId/assignment
module.exports.assignment = async (req, res) => {
  try {
    const orderId = req.params.orderId;
    const { shipperId } = req.body;

    await Orders.updateOne(
      { _id: orderId },
      {
        shipperId: shipperId,
        assignedAt: new Date(),
      },
    );

    const shipper = await Users.findOne({
      _id: shipperId,
      status: "active",
      deleted: false,
    });

    const newOrder = await Orders.findOne({
      _id: orderId,
    }).lean();

    newOrder.shipper = shipper;

    return res.json({
      code: 200,
      message: "Phân công đơn hàng thành công!",
      data: {
        order: newOrder,
      },
    });
  } catch (error) {
    console.log(error);
    return res.json({
      code: 500,
      message: "Phân công đơn hàng thất bại!",
    });
  }
};

//[PATCH] /api/shipper/:orderId/change-status
module.exports.changeStatus = async (req, res) => {
  try {
    const orderId = req.params.orderId;
    const shipperId = req.userId;
    const { orderStatus } = req.body;

    const order = await Orders.findOne({
      _id: orderId,
      shipperId: shipperId,
    });

    if (!order) {
      return res.json({
        code: 404,
        message: "Không tìm thấy đơn hàng!",
      });
    }

    const allowedStatus = {
      CONFIRMED: ["SHIPPING"],
      SHIPPING: ["DELIVERED", "FAILED"],
    };

    if (!allowedStatus[order.orderStatus]?.includes(orderStatus)) {
      return res.json({
        code: 400,
        message: "Trạng thái đơn hàng không hợp lệ!",
      });
    }

    const updateData = {
      orderStatus: orderStatus,
    };

    if (orderStatus === "DELIVERED" && order.paymentMethod === "COD") {
      updateData.paymentStatus = "PAID";
    }

    const result = await Orders.updateOne(
      {
        _id: orderId,
        shipperId: shipperId,
        orderStatus: order.orderStatus,
      },
      {
        $set: updateData,
      },
    );

    if (result.modifiedCount !== 1) {
      return res.json({
        code: 400,
        message: "Đơn hàng đã được cập nhật trước đó!",
      });
    }

    if (orderStatus === "DELIVERED") {
      const orderItems = await OrderItems.find({
        orderId: order._id,
      });

      for (const item of orderItems) {
        await ProductVariants.updateOne(
          {
            _id: item.variantId,
            productId: item.productId,
          },
          {
            $inc: {
              sold: item.quantity,
            },
          },
        );
      }
    }

    const updatedOrder = await Orders.findOne({
      _id: orderId,
    });

    return res.json({
      code: 200,
      message:
        orderStatus === "SHIPPING"
          ? "Đã bắt đầu giao hàng!"
          : orderStatus === "DELIVERED"
            ? "Giao hàng thành công!"
            : "Giao hàng thất bại!",
      data: {
        order: updatedOrder,
      },
    });
  } catch (error) {
    console.log(error);

    return res.json({
      code: 500,
      message: "Cập nhật trạng thái đơn hàng thất bại!",
    });
  }
};

//[GET] /api/shipper/:orderId
module.exports.detail = async (req, res) => {
  try {
    const orderId = req.params.orderId;
    const shipperId = req.userId;
    const order = await Orders.findOne({
      _id: orderId,
      shipperId: shipperId,
    }).lean();

    const shipper = await Users.findOne({
      _id: shipperId,
      deleted: false,
      status: "active",
    });

    order.shipper = shipper;
    if (!order) {
      return res.json({
        code: 404,
        message: "Không tìm thấy đơn hàng!",
      });
    }
    const coupon = await Coupons.findOne({
      _id: order.couponId,
    });
    if (order.couponId) {
      order.coupon = coupon.code;
    }
    const orderItems = await OrderItems.find({
      orderId: order._id,
    }).lean();
    for (const item of orderItems) {
      const product = await Products.findOne({
        _id: item.productId,
      }).select("title");
      const variant = await ProductVariants.findOne({
        _id: item.variantId,
        productId: item.productId,
      }).select("sku attributes thumbnail");
      item.product = product;
      item.variant = variant;
      const priceNew = Math.round(item.price * (1 - item.discount / 100));
      item.priceNew = priceNew;
    }
    res.json({
      code: 200,
      message: "Thành công!",
      data: {
        order,
        orderItems,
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

//[GET] /api/shipper
module.exports.shipper = async (req, res) => {
  try {
    const role = await Roles.findOne({
      title: "Shipper",
      deleted: false,
      status: "active",
    });

    if (!role) {
      return res.json({
        code: 404,
        message: "Không tìm thấy vai trò Shipper!",
      });
    }

    const shippers = await Users.find({
      roleId: role.id,
      deleted: false,
      status: "active",
    }).select("fullName avatar email phone");

    res.json({
      code: 200,
      message: "Thành công!",
      data: {
        shippers,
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

// [GET] /api/shipper/dashboard
module.exports.dashboard = async (req, res) => {
  try {
    const period = req.query.period;

    if (!["day", "week", "month", "year"].includes(period)) {
      return res.json({
        code: 400,
        message: "Khoảng thời gian không hợp lệ!",
      });
    }

    const shipperId = req.userId;
    const { start, end } = statisticHelpers.getDateRange(period);

    const orders = await Orders.find({
      shipperId: shipperId,
      assignedAt: {
        $gte: start,
        $lt: end,
      },
    }).lean();

    const totalAssigned = orders.length;

    const waiting = orders.filter((order) =>
      ["PENDING", "CONFIRMED"].includes(order.orderStatus),
    ).length;

    const shipping = orders.filter(
      (order) => order.orderStatus === "SHIPPING",
    ).length;

    const delivered = orders.filter(
      (order) => order.orderStatus === "DELIVERED",
    ).length;

    const failed = orders.filter(
      (order) => order.orderStatus === "FAILED",
    ).length;

    const completed = delivered + failed;
    const successRate = completed
      ? Number(((delivered / completed) * 100).toFixed(1))
      : 0;

    const codRevenue = orders
      .filter(
        (order) =>
          order.orderStatus === "DELIVERED" && order.paymentMethod === "COD",
      )
      .reduce((total, order) => total + (order.totalPrice || 0), 0);
    // Thống kê thanh toán của các đơn đã giao trong khoảng thời gian đang chọn
    const deliveredOrders = orders.filter(
      (order) => order.orderStatus === "DELIVERED",
    );

    const codOrders = deliveredOrders.filter(
      (order) => order.paymentMethod === "COD",
    );

    const onlineOrders = deliveredOrders.filter(
      (order) => order.paymentMethod !== "COD",
    );

    const paymentStatistics = {
      cod: {
        count: codOrders.length,
        amount: codOrders.reduce(
          (total, order) => total + (order.totalPrice || 0),
          0,
        ),
      },

      online: {
        count: onlineOrders.length,
        amount: onlineOrders.reduce(
          (total, order) => total + (order.totalPrice || 0),
          0,
        ),
      },
    };

    // Tiến độ giao hàng hôm nay
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const tomorrow = new Date(todayStart);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayOrders = await Orders.find({
      shipperId,
      assignedAt: {
        $gte: todayStart,
        $lt: tomorrow,
      },
    }).lean();

    const todayCompleted = todayOrders.filter((order) =>
      ["DELIVERED", "FAILED"].includes(order.orderStatus),
    ).length;

    const todayProgress = {
      total: todayOrders.length,
      completed: todayCompleted,
      remaining: todayOrders.length - todayCompleted,
    };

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
    } else {
      labels = Array.from({ length: 12 }, (_, index) => index + 1);
    }

    const deliveryStatistics = labels.map((label) => {
      let success = 0;
      let failure = 0;
      let waitingCount = 0;
      let shippingCount = 0;

      for (const order of orders) {
        const date = new Date(order.assignedAt);
        let matched = false;

        if (period === "day") {
          matched = date.getHours() === label;
        } else if (period === "week") {
          matched = date.toDateString() === label.toDateString();
        } else if (period === "month") {
          matched = date.getDate() === label;
        } else if (period === "year") {
          matched = date.getMonth() + 1 === label;
        }

        if (!matched) continue;

        if (order.orderStatus === "DELIVERED") success++;
        if (order.orderStatus === "FAILED") failure++;
        if (order.orderStatus === "CONFIRMED") waitingCount++;
        if (order.orderStatus === "SHIPPING") shippingCount++;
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
        success,
        failure,
        waiting: waitingCount,
        shipping: shippingCount,
      };
    });

    // Dữ liệu biểu đồ trạng thái
    const orderStatus = [
      { status: "Chờ giao", count: waiting },
      { status: "Đang giao", count: shipping },
      { status: "Đã giao", count: delivered },
      { status: "Thất bại", count: failed },
    ];

    // Đơn được phân công gần đây
    const recentOrders = [...orders]
      .sort((a, b) => new Date(b.assignedAt) - new Date(a.assignedAt))
      .slice(0, 7);

    res.json({
      code: 200,
      message: "Thành công!",
      data: {
        overview: {
          totalAssigned,
          waiting,
          shipping,
          delivered,
          failed,
          successRate,
          codRevenue,
        },
        deliveryStatistics,
        orderStatus,
        recentOrders,
        paymentStatistics,
        todayProgress,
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
