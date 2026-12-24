import "dotenv/config";
import { prisma } from "./src/shared/database/prisma";

const samples = [
  {
    categorySlug: "daily-bags",
    slug: "demo-gemma-everyday-bag",
    name: "کیف روزمره چرمی GEMMA",
    description: "کیف روزمره زنانه با طراحی مینیمال، مناسب استفاده روزانه و استایل‌های رسمی و کژوال.",
    variants: [
      { sku: "GEMMA-DEMO-BAG-BLACK", name: "مشکی", price: "2850000", color: "مشکی", material: "چرم", quantity: 12 },
      { sku: "GEMMA-DEMO-BAG-BROWN", name: "قهوه‌ای", price: "2850000", color: "قهوه‌ای", material: "چرم", quantity: 8 },
    ],
  },
  {
    categorySlug: "classic-watches",
    slug: "demo-gemma-classic-watch",
    name: "ساعت کلاسیک مینیمال GEMMA",
    description: "ساعت مچی زنانه با طراحی ظریف و بند چرمی؛ انتخابی ساده و شیک برای استفاده روزمره.",
    variants: [
      { sku: "GEMMA-DEMO-WATCH-GOLD", name: "طلایی", price: "3200000", color: "طلایی", material: "استیل", quantity: 10 },
      { sku: "GEMMA-DEMO-WATCH-SILVER", name: "نقره‌ای", price: "3200000", color: "نقره‌ای", material: "استیل", quantity: 9 },
    ],
  },
  {
    categorySlug: "sunglasses",
    slug: "demo-gemma-sunglasses",
    name: "عینک آفتابی فریم مینیمال GEMMA",
    description: "عینک آفتابی زنانه با فریم مینیمال و طراحی مناسب استایل روزمره.",
    variants: [
      { sku: "GEMMA-DEMO-GLASS-BLACK", name: "فریم مشکی", price: "1850000", color: "مشکی", material: "آلیاژ", quantity: 14 },
      { sku: "GEMMA-DEMO-GLASS-GOLD", name: "فریم طلایی", price: "1950000", color: "طلایی", material: "استیل", quantity: 11 },
    ],
  },
  {
    categorySlug: "hoop-earrings",
    slug: "demo-gemma-hoop-earrings",
    name: "گوشواره حلقه‌ای ظریف GEMMA",
    description: "گوشواره حلقه‌ای ظریف با طراحی مینیمال، مناسب استفاده روزانه و مهمانی.",
    variants: [
      { sku: "GEMMA-DEMO-EARRING-GOLD", name: "طلایی", price: "1150000", color: "طلایی", material: "استیل", quantity: 15 },
      { sku: "GEMMA-DEMO-EARRING-SILVER", name: "نقره‌ای", price: "1150000", color: "نقره‌ای", material: "استیل", quantity: 13 },
    ],
  },
];

async function main() {
  const brand = await prisma.brand.findUnique({
    where: { slug: "gemma" },
  });

  if (!brand) throw new Error("برند Gemma در دیتابیس پیدا نشد.");

  for (const sample of samples) {
    await prisma.$transaction(async (tx) => {
      const category = await tx.category.findUnique({
        where: { slug: sample.categorySlug },
        include: {
          attributes: { include: { attribute: true } },
        },
      });

      if (!category) throw new Error(`دسته‌بندی پیدا نشد: ${sample.categorySlug}`);

      const colorAttribute = category.attributes.find(
        (item) => item.attribute.slug === "color",
      )?.attribute;

      const materialAttribute = category.attributes.find(
        (item) => item.attribute.slug === "material",
      )?.attribute;

      if (!colorAttribute || !materialAttribute) {
        throw new Error(`ویژگی رنگ یا جنس برای ${category.name} تعریف نشده است.`);
      }

      const product = await tx.product.upsert({
        where: { slug: sample.slug },
        update: {},
        create: {
          name: sample.name,
          slug: sample.slug,
          description: sample.description,
          status: "ACTIVE",
          categoryId: category.id,
          brandId: brand.id,
        },
      });

      for (const item of sample.variants) {
        const colorValue = await tx.attributeValue.findFirst({
          where: { attributeId: colorAttribute.id, value: item.color },
        });

        const materialValue = await tx.attributeValue.findFirst({
          where: { attributeId: materialAttribute.id, value: item.material },
        });

        if (!colorValue || !materialValue) {
          throw new Error(`مقدار ویژگی پیدا نشد: ${item.sku}`);
        }

        const variant = await tx.productVariant.upsert({
          where: { sku: item.sku },
          update: {},
          create: {
            productId: product.id,
            sku: item.sku,
            name: item.name,
            price: item.price,
            isActive: true,
          },
        });

        if (variant.productId !== product.id) {
          throw new Error(`SKU از قبل متعلق به محصول دیگری است: ${item.sku}`);
        }

        await tx.productVariantAttribute.createMany({
          data: [
            { variantId: variant.id, attributeValueId: colorValue.id },
            { variantId: variant.id, attributeValueId: materialValue.id },
          ],
          skipDuplicates: true,
        });

        await tx.inventory.upsert({
          where: { variantId: variant.id },
          update: {},
          create: {
            variant: { connect: { id: variant.id } },
            quantity: item.quantity,
            reservedQuantity: 0,
            lowStockThreshold: 5,
          },
        });
      }

      console.log(`ثبت شد: ${sample.name} (${sample.variants.length} تنوع)`);
    }, { timeout: 20000 });
  }

  console.log("\nتمام محصولات آزمایشی بررسی و ثبت شدند.");
}

main()
  .catch((error) => {
    console.error("خطا در ثبت محصولات:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
