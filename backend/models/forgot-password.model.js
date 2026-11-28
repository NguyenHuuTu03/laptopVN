const mongoose = require("mongoose");

const forgotSchema = mongoose.Schema({
  email: String,
  otp: String,
  isVerified: {
    type: Boolean,
    default: false,
  },
  expireAt: {
    type: Date,
    expires: 0,
  },
});
const ForgotPassword = mongoose.model(
  "ForgotPassword",
  forgotSchema,
  "forgot_password",
);
module.exports = ForgotPassword;
