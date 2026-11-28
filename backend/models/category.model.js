const mongoose = require("mongoose");
const slug = require("mongoose-slug-updater");
mongoose.plugin(slug);

const categorySchema = new mongoose.Schema(
  {
    categoryCode: String,
    title: String,
    description: String,
    thumbnail: String,
    parentId: String,
    position: Number,
    status: {
      type: String,
      default: "active",
    },
    slug: {
      type: String,
      slug: "title",
      unique: true,
    },
    deleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: Date,
  },
  { timestamps: true },
);

const Categories = mongoose.model("Categories", categorySchema, "categories");
module.exports = Categories;
