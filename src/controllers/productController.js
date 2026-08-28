const asyncHandler = require("../utils/asyncHandler");
const productService = require("../services/productService");
const {
  getCache,
  setCache,
  deleteCache,
} = require("../services/cacheService");

// ================= CREATE PRODUCT =================
const createProduct = asyncHandler(async (req, res) => {
  const image = req.file?.filename || null;

  const product = await productService.createProductService(
    req.body,
    image
  );

  // 🔥 CACHE INVALIDATION
  await deleteCache("products:all");

  return res.status(201).json({
    success: true,
    message: "Product created successfully",
    data: product,
  });
});

// ================= GET ALL PRODUCTS (CACHED + PAGINATION SAFE) =================
const getAllProducts = asyncHandler(async (req, res) => {
  const cacheKey = `products:all:${JSON.stringify(req.query)}`;

  // 🔥 1. CHECK CACHE
  const cachedData = await getCache(cacheKey);

  if (cachedData) {
    return res.status(200).json({
      success: true,
      source: "cache",
      ...cachedData,
    });
  }

  // 🔥 2. DB CALL
  const result = await productService.getAllProductsService(
    req.query
  );

  const responseData = {
    page: result.page,
    limit: result.limit,
    count: result.count,
    data: result.products,
  };

  // 🔥 3. SAVE CACHE
  await setCache(cacheKey, responseData, 300); // 5 min

  return res.status(200).json({
    success: true,
    source: "db",
    ...responseData,
  });
});

// ================= SEARCH PRODUCTS =================
const searchProducts = asyncHandler(async (req, res) => {
  const keyword = req.query.keyword?.trim();

  const data =
    await productService.searchProductsService(keyword);

  return res.status(200).json({
    success: true,
    count: data.length,
    data,
  });
});

// ================= GET SINGLE PRODUCT (CACHE) =================
const getSingleProduct = asyncHandler(async (req, res) => {
  const cacheKey = `product:${req.params.id}`;

  // 🔥 CACHE CHECK
  const cachedProduct = await getCache(cacheKey);

  if (cachedProduct) {
    return res.status(200).json({
      success: true,
      source: "cache",
      data: cachedProduct,
    });
  }

  // DB CALL
  const product =
    await productService.getSingleProductService(
      req.params.id
    );

  // CACHE STORE
  await setCache(cacheKey, product, 600); // 10 min

  return res.status(200).json({
    success: true,
    source: "db",
    data: product,
  });
});

// ================= UPDATE PRODUCT =================
const updateProduct = asyncHandler(async (req, res) => {
  const product =
    await productService.updateProductService(
      req.params.id,
      req.body
    );

  // 🔥 CACHE INVALIDATION
  await deleteCache("products:all:*");
  await deleteCache(`product:${req.params.id}`);

  return res.status(200).json({
    success: true,
    message: "Product updated successfully",
    data: product,
  });
});

// ================= DELETE PRODUCT =================
const deleteProduct = asyncHandler(async (req, res) => {
  const deleted =
    await productService.deleteProductService(
      req.params.id
    );

  // 🔥 CACHE INVALIDATION
  await deleteCache("products:all:*");
  await deleteCache(`product:${req.params.id}`);

  return res.status(200).json({
    success: true,
    message: "Product deleted successfully",
    data: deleted,
  });
});

module.exports = {
  createProduct,
  getAllProducts,
  searchProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct,
};