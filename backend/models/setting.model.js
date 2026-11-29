const mongoose = require("mongoose");

const settingSchema = mongoose.Schema(
  {
    title: String,
    hotline: String,
    email: String,
    address: String,
    description: String,
    footer: String,
    logo: String,
    banner: Array,
    updatedBy: String,
  },
  {
    timestamps: true,
  },
);

const Setting = mongoose.model("Setting", settingSchema, "settings");
module.exports = Setting;
