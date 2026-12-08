import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

// Load .env.local when running via tsx outside Next.js
function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf-8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

import ProductModel from "../src/models/Product";
import UserModel from "../src/models/User";

interface RawJsonProduct {
  id?: number | string;
  name: string;
  slug?: string;
  description?: string;
  price: number | boolean;
  stock?: number;
  category?: string;
  subcategory?: string;
  brand?: string;
  image?: string;
  images?: string[];
  rating?: number;
  reviewCount?: number;
  isFeatured?: boolean;
  isActive?: boolean;
}

function generateSlug(name: string): string {
  return String(name)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function resolveNumericPrice(rawPrice: number | boolean, seedIndex: number): number {
  if (typeof rawPrice === "number" && Number.isFinite(rawPrice) && rawPrice > 0) {
    return Number(rawPrice.toFixed(2));
  }
  // Deterministic realistic fallback price for dataset entries with boolean `price: true`
  const base = 19 + ((seedIndex * 17) % 180);
  return Number((base + 0.99).toFixed(2));
}

async function seed() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error("ERROR: MONGODB_URI is not set in .env.local or environment.");
    process.exit(1);
  }

  console.log("Connecting to MongoDB...");
  await mongoose.connect(mongoUri, { bufferCommands: false });
  console.log("Connected to MongoDB.");

  try {
    // 1. Seed designated test admin (and a test customer) idempotently
    const adminEmail =
      process.env.SEED_ADMIN_EMAIL || "admin@myecommerce.test";
    const adminPassword =
      process.env.SEED_ADMIN_PASSWORD || "Admin@12345";
    const hashedAdminPassword = await bcrypt.hash(adminPassword, 12);

    await UserModel.findOneAndUpdate(
      { email: adminEmail.toLowerCase() },
      {
        $set: {
          name: "Store Admin",
          email: adminEmail.toLowerCase(),
          password: hashedAdminPassword,
          role: "ADMIN",
        },
      },
      { upsert: true, new: true }
    );
    console.log(`Seeded test admin user: ${adminEmail}`);

    // 2. Import products from server/data/product.json without duplicating
    const dataPath = path.resolve(process.cwd(), "server", "data", "product.json");
    if (!fs.existsSync(dataPath)) {
      console.warn(`Dataset not found at ${dataPath}, skipping product import.`);
    } else {
      const raw = fs.readFileSync(dataPath, "utf-8");
      const parsed: unknown = JSON.parse(raw);
      const items: RawJsonProduct[] = Array.isArray(parsed) ? parsed : [];

      let inserted = 0;
      let skipped = 0;
      let failed = 0;

      // Batch-check existing slugs to avoid N+1 queries and duplicates
      const existingDocs = await ProductModel.find({}, { slug: 1, name: 1 }).lean();
      const existingSlugs = new Set(
        existingDocs.map((d) => (d.slug || generateSlug(d.name)).toLowerCase())
      );

      const toInsert = [];
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (!item?.name) {
          failed++;
          continue;
        }
        const slug = (item.slug || generateSlug(item.name)).toLowerCase();
        if (existingSlugs.has(slug)) {
          skipped++;
          continue;
        }
        existingSlugs.add(slug);

        const primaryImage = item.image?.trim() || "/images/logo.png";
        const images =
          Array.isArray(item.images) && item.images.length > 0
            ? item.images
            : [primaryImage];

        const reviewCount = Number(item.reviewCount ?? 0);

        toInsert.push({
          name: item.name.trim(),
          slug,
          description: item.description?.trim() || "",
          price: resolveNumericPrice(item.price, i + 1),
          stock: Math.max(0, Math.floor(Number(item.stock ?? 0))),
          category: item.category?.trim() || "General",
          subcategory: item.subcategory?.trim() || "general",
          brand: item.brand?.trim() || "Store Brand",
          image: primaryImage,
          images,
          variants: [
            { id: `${slug}-std`, label: "Standard", inStock: (item.stock ?? 0) > 0 },
          ],
          rating: Math.min(5, Math.max(0, Number(item.rating ?? 5.0))),
          reviewCount,
          numReviews: reviewCount,
          isFeatured: Boolean(item.isFeatured),
          isActive: item.isActive !== false,
        });
      }

      if (toInsert.length > 0) {
        await ProductModel.insertMany(toInsert, { ordered: false });
        inserted = toInsert.length;
      }

      console.log(
        `Product seed summary: ${inserted} inserted, ${skipped} already existed, ${failed} skipped/invalid.`
      );
    }
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
  }
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
