const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(express.json());

// Load the product dataset once at startup
const dataPath = path.join(__dirname, "data", "product.json");
let products = [];

try {
  const raw = fs.readFileSync(dataPath, "utf-8");
  const parsed = JSON.parse(raw);
  products = Array.isArray(parsed) ? parsed : [];
  console.log(`Loaded ${products.length} products from product.json`);
} catch (err) {
  console.error("Failed to load product.json:", err.message);
  process.exit(1);
}

/**
 * GET /products
 * Supports query parameters:
 * - category (case-insensitive)
 * - subCategory (case-insensitive, matched against product.subcategory)
 * - page (default: 1, minimum: 1)
 * - limit (default: 12, clamped: 1..50)
 */
app.get("/products", (req, res, next) => {
  try {
    const categoryQuery =
      typeof req.query.category === "string"
        ? req.query.category.trim().toLowerCase()
        : "";

    const rawSubCategory =
      typeof req.query.subCategory === "string"
        ? req.query.subCategory
        : typeof req.query.subcategory === "string"
          ? req.query.subcategory
          : "";
    const subCategoryQuery = rawSubCategory.trim().toLowerCase();

    // 1. Apply filtering before pagination
    const filteredProducts = products.filter((product) => {
      if (categoryQuery) {
        const productCategory = String(product.category || "").toLowerCase();
        if (productCategory !== categoryQuery) {
          return false;
        }
      }

      if (subCategoryQuery) {
        const productSubCategory = String(
          product.subcategory || ""
        ).toLowerCase();
        if (productSubCategory !== subCategoryQuery) {
          return false;
        }
      }

      return true;
    });

    // 2. Parse and validate pagination parameters
    const parsedLimit = Number.parseInt(String(req.query.limit || "12"), 10);
    const pageSize =
      Number.isFinite(parsedLimit) && parsedLimit >= 1
        ? Math.min(parsedLimit, 50)
        : 12;

    const totalProducts = filteredProducts.length;
    const totalPages =
      totalProducts === 0 ? 0 : Math.ceil(totalProducts / pageSize);

    const parsedPage = Number.parseInt(String(req.query.page || "1"), 10);
    let currentPage =
      Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

    if (totalPages > 0 && currentPage > totalPages) {
      currentPage = totalPages;
    }

    // 3. Slice only the products for the requested page
    const startIndex = (currentPage - 1) * pageSize;
    const paginatedProducts = filteredProducts.slice(
      startIndex,
      startIndex + pageSize
    );

    res.status(200).json({
      success: true,
      data: paginatedProducts,
      pagination: {
        currentPage,
        pageSize,
        totalProducts,
        totalPages,
        hasNextPage: totalPages > 0 && currentPage < totalPages,
        hasPreviousPage: currentPage > 1,
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /products/:id
 * Returns a single product matching the given ID or HTTP 404.
 */
app.get("/products/:id", (req, res, next) => {
  try {
    const requestedId = String(req.params.id).trim();
    const product = products.find((item) => String(item.id) === requestedId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (err) {
    next(err);
  }
});

function saveProductsToDisk() {
  fs.writeFileSync(dataPath, JSON.stringify(products, null, 2), "utf-8");
}

function generateSlug(name) {
  return String(name)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/**
 * POST /products
 * Creates a new product in the dataset.
 */
app.post("/products", (req, res, next) => {
  try {
    const { name, description, price, category, stock, image, brand, subcategory } =
      req.body || {};

    if (!name || !description || !category || !image) {
      return res.status(400).json({
        success: false,
        message: "Missing required product fields",
      });
    }

    const numericPrice = Number(price);
    const numericStock = Number(stock);
    if (
      !Number.isFinite(numericPrice) ||
      numericPrice <= 0 ||
      !Number.isInteger(numericStock) ||
      numericStock < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid price or stock value",
      });
    }

    const maxId = products.reduce((max, item) => {
      const idNum = Number(item.id);
      return Number.isFinite(idNum) && idNum > max ? idNum : max;
    }, 0);

    const newProduct = {
      id: maxId + 1,
      name: String(name).trim(),
      slug: generateSlug(name),
      description: String(description).trim(),
      price: numericPrice,
      stock: numericStock,
      category: String(category).trim(),
      subcategory: subcategory ? String(subcategory).trim() : "general",
      brand: brand ? String(brand).trim() : "Store Brand",
      image: String(image).trim(),
      rating: 5.0,
      reviewCount: 0,
      isFeatured: false,
      isActive: true,
    };

    products.unshift(newProduct);
    saveProductsToDisk();

    return res.status(201).json({
      success: true,
      data: newProduct,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /products/:id
 * Updates an existing product by ID.
 */
app.put("/products/:id", (req, res, next) => {
  try {
    const requestedId = String(req.params.id).trim();
    const index = products.findIndex((item) => String(item.id) === requestedId);

    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const { name, description, price, category, stock, image, brand, subcategory } =
      req.body || {};

    const numericPrice = Number(price);
    const numericStock = Number(stock);
    if (
      !name ||
      !description ||
      !category ||
      !image ||
      !Number.isFinite(numericPrice) ||
      numericPrice <= 0 ||
      !Number.isInteger(numericStock) ||
      numericStock < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid product fields",
      });
    }

    const existing = products[index];
    const updatedProduct = {
      ...existing,
      name: String(name).trim(),
      slug: generateSlug(name),
      description: String(description).trim(),
      price: numericPrice,
      stock: numericStock,
      category: String(category).trim(),
      subcategory: subcategory
        ? String(subcategory).trim()
        : existing.subcategory,
      brand: brand ? String(brand).trim() : existing.brand,
      image: String(image).trim(),
    };

    products[index] = updatedProduct;
    saveProductsToDisk();

    return res.status(200).json({
      success: true,
      data: updatedProduct,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /products/:id
 * Deletes an existing product by ID.
 */
app.delete("/products/:id", (req, res, next) => {
  try {
    const requestedId = String(req.params.id).trim();
    const index = products.findIndex((item) => String(item.id) === requestedId);

    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    products.splice(index, 1);
    saveProductsToDisk();

    return res.status(200).json({
      success: true,
      message: "Product deleted",
    });
  } catch (err) {
    next(err);
  }
});

// Unexpected error handler
app.use((err, req, res, _next) => {
  console.error("Express API error:", err);
  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

app.listen(PORT, () => {
  console.log(`Express API server running on http://localhost:${PORT}`);
});
