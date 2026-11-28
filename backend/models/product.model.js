const mongoose = require("mongoose");
const slug = require("mongoose-slug-updater");
mongoose.plugin(slug);

const productSchema = new mongoose.Schema(
  {
    productCode: String,
    title: String,
    categoryId: String,
    brandId: String,
    description: String,
    images: {
      type: Array,
      default: [],
    },
    thumbnail: String,

    position: Number,

    specifications: {
      type: Array,
      default: [],
    },
    warranty: String,
    status: {
      type: String,
      default: "active",
    },
    featured: {
      type: Boolean,
      default: false,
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
  {
    timestamps: true,
  },
);

const Products = mongoose.model("Products", productSchema, "products");
module.exports = Products;
