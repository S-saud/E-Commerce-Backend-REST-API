const cacheKeys = {
  PRODUCTS_ALL: (query) => `products:all:${JSON.stringify(query)}`,

  PRODUCT_SINGLE: (id) => `product:${id}`,

  PRODUCT_SEARCH: (keyword) =>
    `product:search:${keyword || "all"}`,

  PRODUCTS_PATTERN: "products:*",
};

module.exports = cacheKeys;