import "dotenv/config";

import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const adapter = new PrismaMariaDb({
  host: process.env.DB_HOST!,
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER!,
  password: process.env.DB_PASSWORD!,
  database: process.env.DB_NAME!,
  connectionLimit: 5,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Starting database seed...");

  // ----------------------------------------
  // Categories
  // ----------------------------------------

  const categories = [
    { name: "ساعت", slug: "watches", sortOrder: 1 },
    { name: "دستبند", slug: "bracelets", sortOrder: 2 },
    { name: "گردنبند", slug: "necklaces", sortOrder: 3 },
    { name: "کیف", slug: "bags", sortOrder: 4 },
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        sortOrder: category.sortOrder,
      },
      create: {
        ...category,
        isActive: true,
      },
    });
  }

  console.log("Categories created.");

  // ----------------------------------------
  // Brands
  // ----------------------------------------

  const brands = [
    { name: "آرورا", slug: "aurora" },
    { name: "مون‌لایت", slug: "moonlight" },
    { name: "لونا", slug: "luna" },
  ];

  for (const brand of brands) {
    await prisma.brand.upsert({
      where: { slug: brand.slug },
      update: { name: brand.name },
      create: {
        ...brand,
        isActive: true,
      },
    });
  }

  console.log("Brands created.");

  // ----------------------------------------
  // Products
  // ----------------------------------------

  const products = [
    {
      name: "ساعت کلاسیک زنانه",
      slug: "classic-womens-watch",
      categorySlug: "watches",
      brandSlug: "aurora",
      sku: "AUR-WATCH-001",
      price: "2500000",
    },
    {
      name: "دستبند ظریف استیل",
      slug: "minimal-steel-bracelet",
      categorySlug: "bracelets",
      brandSlug: "moonlight",
      sku: "MOO-BRACELET-001",
      price: "850000",
    },
    {
      name: "گردنبند مینیمال",
      slug: "minimal-necklace",
      categorySlug: "necklaces",
      brandSlug: "luna",
      sku: "LUN-NECKLACE-001",
      price: "1200000",
    },
    {
      name: "کیف دستی روزمره",
      slug: "everyday-handbag",
      categorySlug: "bags",
      brandSlug: "aurora",
      sku: "AUR-BAG-001",
      price: "3200000",
    },
  ];

  for (const productData of products) {
    const category = await prisma.category.findUniqueOrThrow({
      where: { slug: productData.categorySlug },
    });

    const brand = await prisma.brand.findUniqueOrThrow({
      where: { slug: productData.brandSlug },
    });

    const product = await prisma.product.upsert({
      where: { slug: productData.slug },
      update: {},
      create: {
        name: productData.name,
        slug: productData.slug,
        status: "ACTIVE",
        category: {
          connect: { id: category.id },
        },
        brand: {
          connect: { id: brand.id },
        },
      },
    });

    // --------------------------------------
    // Product Variant
    // --------------------------------------

    const variant = await prisma.productVariant.upsert({
      where: { sku: productData.sku },
      update: {},
      create: {
        sku: productData.sku,
        name: "مدل اصلی",
        price: productData.price,
        isActive: true,
        product: {
          connect: { id: product.id },
        },
      },
    });

    // --------------------------------------
    // Inventory
    // --------------------------------------

    await prisma.inventory.upsert({
      where: { variantId: variant.id },
      update: {},
      create: {
        variantId: variant.id,
        quantity: 10,
        reservedQuantity: 0,
        lowStockThreshold: 5,
      },
    });

    console.log(`Product seeded: ${product.name}`);
  }

  console.log("Database seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });