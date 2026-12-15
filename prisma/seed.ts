import "dotenv/config";

import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const rootCategories = [
  { name: "ساعت", slug: "watches", sortOrder: 1 },
  { name: "دستبند", slug: "bracelets", sortOrder: 2 },
  { name: "گردنبند", slug: "necklaces", sortOrder: 3 },
  { name: "کیف", slug: "bags", sortOrder: 4 },
  { name: "گوشواره", slug: "earrings", sortOrder: 5 },
  { name: "اکسسوری مو", slug: "hair-accessories", sortOrder: 6 },
  { name: "عینک", slug: "glasses", sortOrder: 7 },
];

const subCategories = [
  { name: "ساعت کلاسیک", slug: "classic-watches", parentSlug: "watches", sortOrder: 1 },
  { name: "ساعت فشن", slug: "fashion-watches", parentSlug: "watches", sortOrder: 2 },
  { name: "دستبند ظریف", slug: "delicate-bracelets", parentSlug: "bracelets", sortOrder: 1 },
  { name: "دستبند زنجیری", slug: "chain-bracelets", parentSlug: "bracelets", sortOrder: 2 },
  { name: "گردنبند زنجیری", slug: "chain-necklaces", parentSlug: "necklaces", sortOrder: 1 },
  { name: "گردنبند آویزدار", slug: "pendant-necklaces", parentSlug: "necklaces", sortOrder: 2 },
  { name: "کیف روزمره", slug: "daily-bags", parentSlug: "bags", sortOrder: 1 },
  { name: "کیف دوشی", slug: "shoulder-bags", parentSlug: "bags", sortOrder: 2 },
  { name: "گوشواره میخی", slug: "stud-earrings", parentSlug: "earrings", sortOrder: 1 },
  { name: "گوشواره حلقه‌ای", slug: "hoop-earrings", parentSlug: "earrings", sortOrder: 2 },
  { name: "گیره مو", slug: "hair-clips", parentSlug: "hair-accessories", sortOrder: 1 },
  { name: "تل مو", slug: "headbands", parentSlug: "hair-accessories", sortOrder: 2 },
  { name: "عینک آفتابی", slug: "sunglasses", parentSlug: "glasses", sortOrder: 1 },
  { name: "عینک طبی", slug: "optical-glasses", parentSlug: "glasses", sortOrder: 2 },
];

const brands = [
  { name: "آرورا", slug: "aurora" },
  { name: "مون‌لایت", slug: "moonlight" },
  { name: "لونا", slug: "luna" },
  { name: "الورا", slug: "elora" },
  { name: "نوا", slug: "nova" },
  { name: "رُز", slug: "rose" },
  { name: "آوین", slug: "avin" },
  { name: "ویولا", slug: "viola" },
];

const products = [
  {
    name: "ساعت کلاسیک زنانه",
    slug: "classic-womens-watch",
    categorySlug: "classic-watches",
    brandSlug: "aurora",
    description: "ساعت زنانه با طراحی کلاسیک و ظریف، مناسب استفاده روزمره و استایل رسمی.",
    variants: [
      { sku: "AUR-WATCH-001", name: "طلایی", color: "gold", material: "steel", price: "2500000", stock: 12 },
      { sku: "AUR-WATCH-002", name: "نقره‌ای", color: "silver", material: "steel", price: "2550000", stock: 8 },
    ],
  },
  {
    name: "دستبند ظریف استیل",
    slug: "minimal-steel-bracelet",
    categorySlug: "delicate-bracelets",
    brandSlug: "moonlight",
    description: "دستبند مینیمال استیل با طراحی ساده و مناسب استفاده روزانه.",
    variants: [
      { sku: "MOO-BRACELET-001", name: "طلایی", color: "gold", material: "steel", price: "850000", stock: 20 },
      { sku: "MOO-BRACELET-002", name: "نقره‌ای", color: "silver", material: "steel", price: "890000", stock: 15 },
    ],
  },
  {
    name: "گردنبند مینیمال",
    slug: "minimal-necklace",
    categorySlug: "chain-necklaces",
    brandSlug: "luna",
    description: "گردنبند ظریف با زنجیر مینیمال و جلوه‌ای شیک.",
    variants: [
      { sku: "LUN-NECKLACE-001", name: "نقره‌ای", color: "silver", material: "steel", price: "1200000", stock: 14 },
      { sku: "LUN-NECKLACE-002", name: "طلایی", color: "gold", material: "steel", price: "1250000", stock: 11 },
    ],
  },
  {
    name: "کیف دستی روزمره",
    slug: "everyday-handbag",
    categorySlug: "daily-bags",
    brandSlug: "aurora",
    description: "کیف دستی کاربردی با طراحی ساده برای استفاده روزمره.",
    variants: [
      { sku: "AUR-BAG-001", name: "قهوه‌ای", color: "brown", material: "leather", price: "3200000", stock: 7 },
      { sku: "AUR-BAG-002", name: "مشکی", color: "black", material: "leather", price: "3350000", stock: 9 },
    ],
  },
  {
    name: "ساعت فشن بند فلزی",
    slug: "fashion-metal-watch",
    categorySlug: "fashion-watches",
    brandSlug: "nova",
    description: "ساعت فشن با بند فلزی و طراحی مدرن.",
    variants: [
      { sku: "NOV-WATCH-001", name: "طلایی", color: "gold", material: "steel", price: "2850000", stock: 10 },
      { sku: "NOV-WATCH-002", name: "رزگلد", color: "rose", material: "steel", price: "2950000", stock: 6 },
    ],
  },
  {
    name: "دستبند زنجیری ظریف",
    slug: "delicate-chain-bracelet",
    categorySlug: "chain-bracelets",
    brandSlug: "elora",
    description: "دستبند زنجیری سبک با ظاهر ظریف و زنانه.",
    variants: [
      { sku: "ELO-BRACELET-001", name: "طلایی", color: "gold", material: "alloy", price: "690000", stock: 18 },
      { sku: "ELO-BRACELET-002", name: "نقره‌ای", color: "silver", material: "alloy", price: "720000", stock: 16 },
    ],
  },
  {
    name: "گردنبند آویز قلب",
    slug: "heart-pendant-necklace",
    categorySlug: "pendant-necklaces",
    brandSlug: "rose",
    description: "گردنبند آویز قلب با طراحی لطیف و مناسب هدیه.",
    variants: [
      { sku: "ROS-NECKLACE-001", name: "طلایی", color: "gold", material: "alloy", price: "1450000", stock: 12 },
      { sku: "ROS-NECKLACE-002", name: "نقره‌ای", color: "silver", material: "alloy", price: "1490000", stock: 10 },
    ],
  },
  {
    name: "کیف دوشی مینیمال",
    slug: "minimal-shoulder-bag",
    categorySlug: "shoulder-bags",
    brandSlug: "viola",
    description: "کیف دوشی مینیمال با فضای مناسب برای وسایل ضروری.",
    variants: [
      { sku: "VIO-BAG-001", name: "مشکی", color: "black", material: "leather", price: "4100000", stock: 5 },
      { sku: "VIO-BAG-002", name: "کرم", color: "cream", material: "leather", price: "4200000", stock: 4 },
    ],
  },
  {
    name: "گوشواره میخی مرواریدی",
    slug: "pearl-stud-earrings",
    categorySlug: "stud-earrings",
    brandSlug: "luna",
    description: "گوشواره میخی با ظاهر مرواریدی و طراحی کلاسیک.",
    variants: [
      { sku: "LUN-EARRING-001", name: "سفید", color: "cream", material: "alloy", price: "780000", stock: 20 },
      { sku: "LUN-EARRING-002", name: "طلایی", color: "gold", material: "alloy", price: "820000", stock: 17 },
    ],
  },
  {
    name: "گوشواره حلقه‌ای",
    slug: "classic-hoop-earrings",
    categorySlug: "hoop-earrings",
    brandSlug: "moonlight",
    description: "گوشواره حلقه‌ای ساده و سبک برای استایل روزانه.",
    variants: [
      { sku: "MOO-EARRING-001", name: "طلایی", color: "gold", material: "steel", price: "950000", stock: 13 },
      { sku: "MOO-EARRING-002", name: "نقره‌ای", color: "silver", material: "steel", price: "980000", stock: 12 },
    ],
  },
  {
    name: "گیره مو طرح گل",
    slug: "floral-hair-clip",
    categorySlug: "hair-clips",
    brandSlug: "avin",
    description: "گیره موی تزئینی با طراحی گل و مناسب استایل روزانه.",
    variants: [
      { sku: "AVI-HAIR-001", name: "کرم", color: "cream", material: "resin", price: "320000", stock: 25 },
      { sku: "AVI-HAIR-002", name: "مشکی", color: "black", material: "resin", price: "320000", stock: 22 },
    ],
  },
  {
    name: "تل مو پارچه‌ای",
    slug: "fabric-headband",
    categorySlug: "headbands",
    brandSlug: "elora",
    description: "تل مو پارچه‌ای سبک با طراحی ساده و راحت.",
    variants: [
      { sku: "ELO-HAIR-001", name: "کرم", color: "cream", material: "fabric", price: "450000", stock: 15 },
      { sku: "ELO-HAIR-002", name: "قهوه‌ای", color: "brown", material: "fabric", price: "450000", stock: 13 },
    ],
  },
  {
    name: "عینک آفتابی فریم مشکی",
    slug: "black-frame-sunglasses",
    categorySlug: "sunglasses",
    brandSlug: "nova",
    description: "عینک آفتابی با فریم مشکی و طراحی مدرن.",
    variants: [
      { sku: "NOV-GLASS-001", name: "مشکی", color: "black", material: "alloy", price: "1750000", stock: 9 },
      { sku: "NOV-GLASS-002", name: "قهوه‌ای", color: "brown", material: "alloy", price: "1790000", stock: 7 },
    ],
  },
  {
    name: "عینک طبی فریم ظریف",
    slug: "minimal-optical-glasses",
    categorySlug: "optical-glasses",
    brandSlug: "viola",
    description: "فریم عینک طبی ظریف با طراحی مینیمال.",
    variants: [
      { sku: "VIO-GLASS-001", name: "طلایی", color: "gold", material: "alloy", price: "1950000", stock: 8 },
      { sku: "VIO-GLASS-002", name: "مشکی", color: "black", material: "alloy", price: "1890000", stock: 8 },
    ],
  },
  {
    name: "دستبند استیل نگین‌دار",
    slug: "crystal-steel-bracelet",
    categorySlug: "delicate-bracelets",
    brandSlug: "rose",
    description: "دستبند استیل با جزئیات نگین‌دار و جلوه‌ای ظریف.",
    variants: [
      { sku: "ROS-BRACELET-001", name: "طلایی", color: "gold", material: "steel", price: "1100000", stock: 10 },
      { sku: "ROS-BRACELET-002", name: "نقره‌ای", color: "silver", material: "steel", price: "1150000", stock: 9 },
    ],
  },
  {
    name: "گردنبند زنجیری چندلایه",
    slug: "layered-chain-necklace",
    categorySlug: "chain-necklaces",
    brandSlug: "elora",
    description: "گردنبند چندلایه با زنجیرهای ظریف و طراحی امروزی.",
    variants: [
      { sku: "ELO-NECKLACE-001", name: "طلایی", color: "gold", material: "alloy", price: "1650000", stock: 8 },
      { sku: "ELO-NECKLACE-002", name: "نقره‌ای", color: "silver", material: "alloy", price: "1690000", stock: 8 },
    ],
  },
  {
    name: "کیف دستی کوچک",
    slug: "small-handbag",
    categorySlug: "daily-bags",
    brandSlug: "avin",
    description: "کیف دستی کوچک و سبک برای قرارهای روزانه.",
    variants: [
      { sku: "AVI-BAG-001", name: "کرم", color: "cream", material: "leather", price: "2750000", stock: 6 },
      { sku: "AVI-BAG-002", name: "مشکی", color: "black", material: "leather", price: "2800000", stock: 7 },
    ],
  },
  {
    name: "گوشواره حلقه‌ای نگین‌دار",
    slug: "crystal-hoop-earrings",
    categorySlug: "hoop-earrings",
    brandSlug: "aurora",
    description: "گوشواره حلقه‌ای با جزئیات نگین‌دار و طراحی ظریف.",
    variants: [
      { sku: "AUR-EARRING-001", name: "طلایی", color: "gold", material: "alloy", price: "1050000", stock: 11 },
      { sku: "AUR-EARRING-002", name: "نقره‌ای", color: "silver", material: "alloy", price: "1090000", stock: 10 },
    ],
  },
  {
    name: "گیره مو مینیمال",
    slug: "minimal-hair-clip",
    categorySlug: "hair-clips",
    brandSlug: "moonlight",
    description: "گیره موی ساده با طراحی مینیمال و کاربردی.",
    variants: [
      { sku: "MOO-HAIR-001", name: "قهوه‌ای", color: "brown", material: "resin", price: "280000", stock: 30 },
      { sku: "MOO-HAIR-002", name: "کرم", color: "cream", material: "resin", price: "280000", stock: 28 },
    ],
  },
  {
    name: "ساعت مینیمال بند چرمی",
    slug: "minimal-leather-watch",
    categorySlug: "classic-watches",
    brandSlug: "luna",
    description: "ساعت مینیمال با بند چرمی و صفحه ساده.",
    variants: [
      { sku: "LUN-WATCH-001", name: "قهوه‌ای", color: "brown", material: "leather", price: "3100000", stock: 7 },
      { sku: "LUN-WATCH-002", name: "مشکی", color: "black", material: "leather", price: "3150000", stock: 6 },
    ],
  },
];

const colors = [
  { value: "طلایی", slug: "gold" },
  { value: "نقره‌ای", slug: "silver" },
  { value: "مشکی", slug: "black" },
  { value: "قهوه‌ای", slug: "brown" },
  { value: "کرم", slug: "cream" },
  { value: "رزگلد", slug: "rose" },
];

const materials = [
  { value: "استیل", slug: "steel" },
  { value: "چرم", slug: "leather" },
  { value: "آلیاژ", slug: "alloy" },
  { value: "رزین", slug: "resin" },
  { value: "پارچه", slug: "fabric" },
];

async function main() {
  console.log("Starting expanded database seed...");

  const categoryIds = new Map<string, string>();
  const brandIds = new Map<string, string>();

  for (const data of rootCategories) {
    const category = await prisma.category.upsert({
      where: { slug: data.slug },
      update: {
        name: data.name,
        sortOrder: data.sortOrder,
        parentId: null,
        isActive: true,
      },
      create: {
        ...data,
        isActive: true,
      },
    });

    categoryIds.set(data.slug, category.id);
  }

  for (const data of subCategories) {
    const parentId = categoryIds.get(data.parentSlug);

    if (!parentId) {
      throw new Error(`Parent category not found: ${data.parentSlug}`);
    }

    const category = await prisma.category.upsert({
      where: { slug: data.slug },
      update: {
        name: data.name,
        sortOrder: data.sortOrder,
        parentId,
        isActive: true,
      },
      create: {
        name: data.name,
        slug: data.slug,
        sortOrder: data.sortOrder,
        parentId,
        isActive: true,
      },
    });

    categoryIds.set(data.slug, category.id);
  }

  console.log(`Categories ready: ${categoryIds.size}`);

  for (const data of brands) {
    const brand = await prisma.brand.upsert({
      where: { slug: data.slug },
      update: {
        name: data.name,
        isActive: true,
      },
      create: {
        ...data,
        isActive: true,
      },
    });

    brandIds.set(data.slug, brand.id);
  }

  console.log(`Brands ready: ${brandIds.size}`);

  const colorAttribute = await prisma.attribute.upsert({
    where: { slug: "color" },
    update: { name: "رنگ" },
    create: { name: "رنگ", slug: "color" },
  });

  const materialAttribute = await prisma.attribute.upsert({
    where: { slug: "material" },
    update: { name: "جنس" },
    create: { name: "جنس", slug: "material" },
  });

  const colorValueIds = new Map<string, string>();
  const materialValueIds = new Map<string, string>();

  for (const item of colors) {
    const value = await prisma.attributeValue.upsert({
      where: {
        attributeId_slug: {
          attributeId: colorAttribute.id,
          slug: item.slug,
        },
      },
      update: { value: item.value },
      create: {
        attributeId: colorAttribute.id,
        value: item.value,
        slug: item.slug,
      },
    });

    colorValueIds.set(item.slug, value.id);
  }

  for (const item of materials) {
    const value = await prisma.attributeValue.upsert({
      where: {
        attributeId_slug: {
          attributeId: materialAttribute.id,
          slug: item.slug,
        },
      },
      update: { value: item.value },
      create: {
        attributeId: materialAttribute.id,
        value: item.value,
        slug: item.slug,
      },
    });

    materialValueIds.set(item.slug, value.id);
  }

  for (const categoryId of categoryIds.values()) {
    await prisma.categoryAttribute.upsert({
      where: {
        categoryId_attributeId: {
          categoryId,
          attributeId: colorAttribute.id,
        },
      },
      update: {},
      create: { categoryId, attributeId: colorAttribute.id },
    });

    await prisma.categoryAttribute.upsert({
      where: {
        categoryId_attributeId: {
          categoryId,
          attributeId: materialAttribute.id,
        },
      },
      update: {},
      create: { categoryId, attributeId: materialAttribute.id },
    });
  }

  console.log("Attributes and category relations ready.");

  const brandCategoryRelations = [
    ["aurora", "watches"],
    ["aurora", "bags"],
    ["aurora", "earrings"],
    ["moonlight", "bracelets"],
    ["moonlight", "earrings"],
    ["moonlight", "hair-accessories"],
    ["luna", "watches"],
    ["luna", "necklaces"],
    ["luna", "earrings"],
    ["elora", "bracelets"],
    ["elora", "necklaces"],
    ["elora", "hair-accessories"],
    ["nova", "watches"],
    ["nova", "glasses"],
    ["rose", "bracelets"],
    ["rose", "necklaces"],
    ["rose", "earrings"],
    ["avin", "bags"],
    ["avin", "hair-accessories"],
    ["viola", "bags"],
    ["viola", "glasses"],
  ];

  for (const [brandSlug, categorySlug] of brandCategoryRelations) {
    const brandId = brandIds.get(brandSlug);
    const categoryId = categoryIds.get(categorySlug);

    if (!brandId || !categoryId) {
      throw new Error(`Invalid brand/category relation: ${brandSlug}/${categorySlug}`);
    }

    await prisma.brandCategory.upsert({
      where: {
        brandId_categoryId: { brandId, categoryId },
      },
      update: {},
      create: { brandId, categoryId },
    });
  }

  console.log("Brand-category relations ready.");

  let createdOrFoundProducts = 0;
  let createdOrFoundVariants = 0;

  for (const data of products) {
    const categoryId = categoryIds.get(data.categorySlug);
    const brandId = brandIds.get(data.brandSlug);

    if (!categoryId || !brandId) {
      throw new Error(`Category or brand missing for product: ${data.slug}`);
    }

    const product = await prisma.product.upsert({
      where: { slug: data.slug },
      update: {},
      create: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        status: "ACTIVE",
        categoryId,
        brandId,
      },
    });

    createdOrFoundProducts++;

    for (const variantData of data.variants) {
      const variant = await prisma.productVariant.upsert({
        where: { sku: variantData.sku },
        update: {},
        create: {
          productId: product.id,
          sku: variantData.sku,
          name: variantData.name,
          price: variantData.price,
          isActive: true,
        },
      });

      createdOrFoundVariants++;

      await prisma.inventory.upsert({
        where: { variantId: variant.id },
        update: {},
        create: {
          variantId: variant.id,
          quantity: variantData.stock,
          reservedQuantity: 0,
          lowStockThreshold: 5,
        },
      });

      const colorValueId = colorValueIds.get(variantData.color);
      const materialValueId = materialValueIds.get(variantData.material);

      if (!colorValueId || !materialValueId) {
        throw new Error(`Attribute value missing for SKU: ${variantData.sku}`);
      }

      await prisma.productVariantAttribute.upsert({
        where: {
          variantId_attributeValueId: {
            variantId: variant.id,
            attributeValueId: colorValueId,
          },
        },
        update: {},
        create: {
          variantId: variant.id,
          attributeValueId: colorValueId,
        },
      });

      await prisma.productVariantAttribute.upsert({
        where: {
          variantId_attributeValueId: {
            variantId: variant.id,
            attributeValueId: materialValueId,
          },
        },
        update: {},
        create: {
          variantId: variant.id,
          attributeValueId: materialValueId,
        },
      });
    }

    console.log(`Product ready: ${data.name}`);
  }

  console.log("Database seed completed successfully.");
  console.log(`Categories: ${categoryIds.size}`);
  console.log(`Brands: ${brandIds.size}`);
  console.log(`Products: ${createdOrFoundProducts}`);
  console.log(`Variants: ${createdOrFoundVariants}`);
}

main()
  .catch((error) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });