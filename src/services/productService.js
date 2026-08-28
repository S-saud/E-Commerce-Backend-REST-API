const pool = require("../config/db");
const AppError = require("../utils/AppError");
const cache = require("../utils/cacheManager");

// ================= CREATE PRODUCT =================
const createProductService = async (data, image) => {
  const { name, description, price, stock, category_id } = data;

  if (!name?.trim()) {
    throw new AppError("Product name is required", 400);
  }

  const result = await pool.query(
    `INSERT INTO products 
     (name, description, price, stock, category_id, image)
     VALUES ($1,$2,$3,$4,$5,$6)
     RETURNING *`,
    [name, description, price, stock, category_id, image]
  );

  // 🔥 INVALIDATE ALL PRODUCT CACHE
  await cache.deleteByPattern("products:*");

  return result.rows[0];
};

// ================= GET ALL PRODUCTS =================
const getAllProductsService = async (query) => {
  const key = `products:${JSON.stringify(query)}`;

  // 🔥 CHECK CACHE
  const cached = await cache.getCache(key);
  if (cached) return cached;

  const { page = 1, keyword, category, min, max, sort } = query;

  const limit = 10;
  const offset = (page - 1) * limit;

  let sql = `SELECT * FROM products WHERE 1=1`;
  const values = [];
  let i = 1;

  if (keyword) {
    sql += ` AND name ILIKE $${i}`;
    values.push(`%${keyword}%`);
    i++;
  }

  if (category) {
    sql += ` AND category_id = $${i}`;
    values.push(category);
    i++;
  }

  if (min) {
    sql += ` AND price >= $${i}`;
    values.push(min);
    i++;
  }

  if (max) {
    sql += ` AND price <= $${i}`;
    values.push(max);
    i++;
  }

  sql += ` ORDER BY id DESC LIMIT $${i} OFFSET $${i + 1}`;
  values.push(limit, offset);

  const result = await pool.query(sql, values);

  const response = {
    page,
    count: result.rows.length,
    products: result.rows,
  };

  // 🔥 SET CACHE
  await cache.setCache(key, response, 60);

  return response;
};

// ================= UPDATE =================
const updateProductService = async (id, data) => {
  const result = await pool.query(
    `UPDATE products
     SET name = COALESCE($1, name),
         description = COALESCE($2, description),
         price = COALESCE($3, price),
         stock = COALESCE($4, stock),
         category_id = COALESCE($5, category_id)
     WHERE id = $6
     RETURNING *`,
    [data.name, data.description, data.price, data.stock, data.category_id, id]
  );

  if (!result.rows.length) {
    throw new AppError("Product not found", 404);
  }

  // 🔥 CLEAR CACHE
  await cache.deleteByPattern("products:*");

  return result.rows[0];
};

// ================= DELETE =================
const deleteProductService = async (id) => {
  const result = await pool.query(
    "DELETE FROM products WHERE id = $1 RETURNING *",
    [id]
  );

  if (!result.rows.length) {
    throw new AppError("Product not found", 404);
  }

  await cache.deleteByPattern("products:*");

  return result.rows[0];
};

module.exports = {
  createProductService,
  getAllProductsService,
  getSingleProductService: async (id) => {
    const cached = await cache.getCache(`product:${id}`);
    if (cached) return cached;

    const result = await pool.query("SELECT * FROM products WHERE id=$1", [id]);

    if (!result.rows.length) throw new AppError("Product not found", 404);

    await cache.setCache(`product:${id}`, result.rows[0], 120);

    return result.rows[0];
  },
  updateProductService,
  deleteProductService,
};