const ProductVariants = require("../models/product_variants.model");

const caculateHelpers = require("./caculate");
module.exports.formatProduct = (product, allVariants) => {
  return {
    title: product.title,
    description: product.description || "",
    specifications: product.specifications || [],
    variants: allVariants.map((item) => ({
      sku: item.sku,
      attributes: item.attributes || [],
      price: caculateHelpers.formatPrice(
        caculateHelpers.priceNew(item.price, item.discount),
      ),
    })),
  };
};

module.exports.getProduct = async (products) => {
  if (!products.length) return [];
  const productIds = products.map((item) => item._id);
  const variants = await ProductVariants.find({
    productId: { $in: productIds },
    status: "active",
  });

  return products.map((product) => {
    const productVariants = variants.filter(
      (variant) => String(variant.productId) === String(product._id),
    );

    return this.formatProduct(product, productVariants);
  });
};

module.exports.searchSpec = (product, keyword) => {
  for (const group of product.specifications) {
    for (const item of group.items) {
      const text = `${item.key} ${item.value}`;

      if (text.toLowerCase().includes(keyword.toLowerCase())) {
        return true;
      }
    }
  }

  return false;
};
