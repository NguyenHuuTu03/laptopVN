const Orders = require("../../../../models/order.model");
const OrderItems = require("../../../../models/order_item.model");
const Coupons = require("../../../../models/coupon.model");
const Products = require("../../../../models/product.model");
const ProductVariants = require("../../../../models/product_variants.model");
const Users = require("../../../../models/user.model");
const refundHelpers = require("../../../../helpers/refund");

//[GET] /api/admin/orders
module.exports.index = async (req, res) => {
  try {
    let find = {
      paymentStatus: { $in: ["PENDING", "PAID"] },
    };

    //search
    if (req.query.keyword) {
      find.$or = [
        { shippingPhone: req.query.keyword },
        { orderCode: req.query.keyword.toUpperCase() },
      ];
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

    //sort
    let sort = {
      createdAt: -1,
    };

    if (req.query.sort) {
      const [sortKey, sortValue] = req.query.sort.split("-");

      sort = {
        [sortKey]: sortValue === "asc" ? 1 : -1,
      };
    }
    //sort

    //pagination
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.max(Number(req.query.limit) || 10, 1);

    const skip = (page - 1) * limit;

    const totalOrders = await Orders.countDocuments(find);

    const totalPages = Math.ceil(totalOrders / limit);
    //pagination

    const orders = await Orders.find(find).sort(sort).skip(skip).limit(limit);
    res.json({
      code: 200,
      message: "Thành công!",
      data: {
        orders,
        pagination: {
          currentPage: page,
          limit,
          totalOrders,
          totalPages,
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

//[GET] /api/admin/orders/:orderId
module.exports.detail = async (req, res) => {
  try {
    const orderId = req.params.orderId;
    const order = await Orders.findOne({
      _id: orderId,
    }).lean();
    if (!order) {
      return res.json({
        code: 404,
        message: "Không tìm thấy đơn hàng!",
      });
    }

    const shipper = await Users.findOne({
      _id: order.shipperId,
      deleted: false,
      status: "active",
    });

    order.shipper = shipper;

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
      message: "Lấy thông tin đơn hàng thành công!",
      data: {
        order,
        orderItems,
      },
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: 500,
      message: "Lấy thông tin đơn hàng thất bại!",
    });
  }
};

//[PATCH] /api/admin/orders/:orderId/change-status
module.exports.changeStatus = async (req, res) => {
  try {
    const orderId = req.params.orderId;
    const order = await Orders.findOne({
      _id: orderId,
    });
    if (!order) {
      return res.json({
        code: 404,
        message: "Không tìm thấy đơn hàng!",
      });
    }
    const { orderStatus } = req.body;

    const checkedStatus = ["CONFIRMED", "CANCELLED"].includes(orderStatus);

    if (!checkedStatus) {
      return res.json({
        code: 400,
        message: "Trạng thái đơn hàng không hợp lệ!",
      });
    }

    if (order.orderStatus !== "PENDING") {
      return res.json({
        code: 400,
        message: "Đơn hàng không thể thay đổi trạng thái!",
      });
    }

    order.orderStatus = orderStatus;
    await order.save();

    if (orderStatus === "CANCELLED") {
      const orderItems = await OrderItems.find({
        orderId: order._id,
      });

      await refundHelpers.restockItems(orderItems);

      if (order.couponId) {
        await refundHelpers.releaseCoupon(order.couponId);
      }
    }
    res.json({
      code: 200,
      message:
        orderStatus == "CONFIRMED"
          ? "Đã xác nhận đơn hàng!"
          : "Đã huỷ đơn hàng!",
      data: { order },
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: 500,
      message: "Thay đổi trạng thái đơn hàng thất bại!",
    });
  }
};
