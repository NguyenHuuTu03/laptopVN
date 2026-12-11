const Users = require("../../../../models/user.model");
const Roles = require("../../../../models/role.model");
const Orders = require("../../../../models/order.model");
const bcrypt = require("bcrypt");

//[GET] /api/admin/users
module.exports.index = async (req, res) => {
  try {
    let find = {
      deleted: false,
    };

    //search
    if (req.query.keyword) {
      const keywordRegex = new RegExp(req.query.keyword, "i");

      find.$or = [
        { fullName: keywordRegex },
        { email: keywordRegex },
        { userCode: req.query.keyword.toUpperCase() },
      ];
    }
    //search

    //filter
    if (req.query.status) {
      find.status = req.query.status;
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

    const totalUsers = await Users.countDocuments(find);

    const totalPages = Math.ceil(totalUsers / limit);
    //pagination

    const roleIdUser = await Roles.findOne({
      deleted: false,
      slug: "user",
    });

    if (roleIdUser) {
      find.roleId = {
        $ne: roleIdUser._id,
      };
    }

    const users = await Users.find(find)
      .select("-password")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean();

    for (const user of users) {
      const role = await Roles.findOne({
        _id: user.roleId,
        deleted: false,
      }).select("title");
      user.role = role.title ? role.title : "Không xác định";
    }
    res.json({
      code: 200,
      message: "Thành công!",
      data: {
        users,
        pagination: {
          currentPage: page,
          limit,
          totalUsers,
          totalPages,
        },
        currentId: req.userId,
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

//[GET] /api/admin/users/:userId
module.exports.detail = async (req, res) => {
  try {
    const userId = req.params.userId;
    const user = await Users.findOne({
      _id: userId,
      deleted: false,
    })
      .select("-password")
      .lean();

    if (!user) {
      return res.json({
        code: 404,
        message: "Không tìm thấy người dùng!",
      });
    }

    const role = await Roles.findOne({
      _id: user.roleId,
      deleted: false,
    }).select("title permission");
    user.role = role;

    res.json({
      code: 200,
      message: "Thành công!",
      data: {
        user,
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

//[POST] /api/admin/users
module.exports.create = async (req, res) => {
  try {
    const existUser = await Users.findOne({
      email: req.body.email,
      deleted: false,
    });
    if (existUser) {
      return res.json({
        code: 400,
        message: "Email đã tồn tại!",
      });
    }
    const role = await Roles.findOne({
      _id: req.body.roleId,
      deleted: false,
    });
    if (!role) {
      return res.json({
        code: 400,
        message: "Vai trò không hợp lệ!",
      });
    }

    const roleTitle = role.title.trim().toLowerCase();
    const isAdmin = roleTitle === "admin" || roleTitle === "quản trị viên";

    const prefix = isAdmin ? "AD" : "NV";

    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    const totalByPrefix = await Users.countDocuments({
      userCode: { $regex: `^${prefix}` },
    });

    const user = new Users({
      userCode: prefix + (totalByPrefix + 1),
      fullName: req.body.fullName,
      email: req.body.email,
      password: hashedPassword,
      phone: req.body.phone || "",
      roleId: req.body.roleId || null,
      address: req.body.address || "",
      avatar: req.body.avatar || "",
    });
    await user.save();
    res.json({
      code: 200,
      message: "Thêm người dùng thành công!",
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: 500,
      message: "Thêm người dùng thất bại!",
    });
  }
};

//[PATCH] /api/admin/users/:userId
module.exports.edit = async (req, res) => {
  try {
    const userId = req.params.userId;
    const user = await Users.findOne({
      _id: userId,
      deleted: false,
    });
    if (!user) {
      return res.json({
        code: 404,
        message: "Không tìm thấy người dùng!",
      });
    }
    const existUser = await Users.findOne({
      email: req.body.email,
      _id: { $ne: userId },
      deleted: false,
    });
    if (existUser) {
      return res.json({
        code: 400,
        message: "Email đã được sử dụng!",
      });
    }
    await Users.updateOne(
      {
        _id: userId,
      },
      {
        fullName: req.body.fullName,
        email: req.body.email,
        phone: req.body.phone,
        address: req.body.address,
        roleId: req.body.roleId || null,
        avatar: req.body.avatar,
        status: req.body.status,
      },
    );

    const newUser = await Users.findOne({
      _id: userId,
      deleted: false,
    })
      .select("-password")
      .lean();

    if (newUser.roleId) {
      const role = await Roles.findOne({
        _id: newUser.roleId,
        deleted: false,
      }).select("title");
      newUser.role = role || null;
    } else {
      newUser.role = null;
    }

    res.json({
      code: 200,
      message: "Cập nhật thông tin người dùng thành công!",
      data: {
        user: newUser,
      },
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: 500,
      message: "Cập nhật thông tin người dùng thất bại!",
    });
  }
};

//[DELETE] /api/admin/users/:userId
module.exports.delete = async (req, res) => {
  try {
    const userId = req.params.userId;
    if (req.userId.toString() === userId) {
      return res.json({
        code: 400,
        message: "Không thể xoá tài khoản đang đăng nhập!",
      });
    }
    const user = await Users.findOne({
      _id: userId,
      deleted: false,
    });
    if (!user) {
      return res.json({
        code: 404,
        message: "Không tìm thấy người dùng!",
      });
    }

    const role = await Roles.findOne({
      _id: user.roleId,
      deleted: false,
    }).select("slug");

    if (role?.slug === "shipper") {
      const existsOrder = await Orders.exists({
        shipperId: userId,
        orderStatus: {
          $in: ["CONFIRMED", "SHIPPING"],
        },
      });

      if (existsOrder) {
        return res.json({
          code: 400,
          message: "Không thể xóa Shipper vì vẫn còn đơn cần giao!",
        });
      }
    }

    user.deleted = true;
    await user.save();
    res.json({
      code: 200,
      message: "Xoá người dùng thành công!",
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: 500,
      message: "Xoá người dùng thất bại!",
    });
  }
};

//[PATCH] /api/admin/users/:userId/change-status
module.exports.changeStatus = async (req, res) => {
  try {
    const userId = req.params.userId;
    if (req.userId.toString() === userId) {
      return res.json({
        code: 400,
        message: "Không thể thay đổi trạng thái!",
      });
    }
    const user = await Users.findOne({
      _id: userId,
      deleted: false,
    });
    if (!user) {
      return res.json({
        code: 404,
        message: "Không tìm thấy người dùng!",
      });
    }
    const { status } = req.body;
    const checkedStatus = ["active", "inactive"].includes(status);
    if (!checkedStatus) {
      return res.json({
        code: 400,
        message: "Trạng thái không hợp lệ!",
      });
    }

    if (status === "inactive") {
      const role = await Roles.findOne({
        _id: user.roleId,
        deleted: false,
      }).select("slug");

      if (role?.slug === "shipper") {
        const existsOrder = await Orders.exists({
          shipperId: userId,
          orderStatus: {
            $in: ["CONFIRMED", "SHIPPING"],
          },
        });

        if (existsOrder) {
          return res.json({
            code: 400,
            message:
              "Không thể khóa tài khoản Shipper vì vẫn còn đơn cần giao!",
          });
        }
      }
    }

    user.status = status;
    await user.save();
    res.json({
      code: 200,
      message: "Cập nhật trạng thái thành công!",
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: 500,
      message: "Cập nhật trạng thái thất bại!",
    });
  }
};

//[PATCH] /api/admin/users/:userId/reset-password
module.exports.resetPassword = async (req, res) => {
  try {
    const userId = req.params.userId;
    const user = await Users.findOne({
      _id: userId,
      deleted: false,
    });
    if (!user) {
      return res.json({
        code: 404,
        message: "Không tìm thấy người dùng!",
      });
    }

    const role = await Roles.findOne({
      slug: "admin",
      deleted: false,
    });

    if (role._id.equals(user.roleId)) {
      return res.json({
        code: 400,
        message: "Không có quyền đổi mật khẩu!",
      });
    }

    const { password, confirmPassword } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    if (password !== confirmPassword) {
      return res.json({
        code: 400,
        message: "Mật khẩu xác nhận không khớp!",
      });
    }

    await Users.updateOne(
      {
        _id: userId,
      },
      {
        password: hashedPassword,
      },
    );
    res.json({
      code: 200,
      message: "Đặt lại mật khẩu thành công!",
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: 500,
      message: "Đặt lại mật khẩu thất bại",
    });
  }
};

// [PATCH] /api/admin/users/:userId/change-password
module.exports.changePassword = async (req, res) => {
  try {
    const userId = req.params.userId;
    const user = await Users.findOne({
      _id: userId,
      deleted: false,
      status: "active",
    });
    if (!user) {
      return res.json({
        code: 404,
        message: "Không tìm thấy người dùng!",
      });
    }

    const { password, newPassword, confirmPassword } = req.body;

    const checkPassword = await bcrypt.compare(password, user.password);

    if (!checkPassword) {
      return res.json({
        code: 400,
        message: "Mật khẩu hiện tại không chính xác!",
      });
    }

    if (password === newPassword) {
      return res.json({
        code: 400,
        message: "Mật khẩu mới phải khác mật khẩu hiện tại!",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.json({
        code: 400,
        message: "Mật khẩu xác nhận không khớp!",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await Users.updateOne(
      {
        _id: userId,
      },
      {
        password: hashedPassword,
      },
    );
    res.json({
      code: 200,
      message: "Đổi mật khẩu thành công!",
    });
  } catch (error) {
    console.log(error);
    res.json({
      code: 500,
      message: "Đổi mật khẩu thất bại!",
    });
  }
};
