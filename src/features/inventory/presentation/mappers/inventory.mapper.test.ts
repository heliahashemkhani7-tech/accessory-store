import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { toInventoryListItemEntity } from "./inventory.mapper";

describe("toInventoryListItemEntity", () => {
  const baseVariant = {
    id: "variant-1",
    sku: "SKU-001",
    name: "Gold",
    product: { name: "Ring" },
  };

  it("marks variants without inventory as needing attention", () => {
    const result = toInventoryListItemEntity({
      ...baseVariant,
      inventory: null,
    });

    assert.equal(result.hasInventory, false);
    assert.equal(result.quantity, 0);
    assert.equal(result.reservedQuantity, 0);
    assert.equal(result.availableQuantity, 0);
    assert.equal(result.isLowStock, true);
  });

  it("marks inventory at the threshold as low stock", () => {
    const result = toInventoryListItemEntity({
      ...baseVariant,
      inventory: {
        quantity: 5,
        reservedQuantity: 0,
        lowStockThreshold: 5,
      },
    });

    assert.equal(result.hasInventory, true);
    assert.equal(result.isLowStock, true);
  });

  it("marks inventory above the threshold as healthy", () => {
    const result = toInventoryListItemEntity({
      ...baseVariant,
      inventory: {
        quantity: 10,
        reservedQuantity: 2,
        lowStockThreshold: 5,
      },
    });

    assert.equal(result.availableQuantity, 8);
    assert.equal(result.isLowStock, false);
  });

  it("uses available quantity after reservations", () => {
    const result = toInventoryListItemEntity({
      ...baseVariant,
      inventory: {
        quantity: 10,
        reservedQuantity: 6,
        lowStockThreshold: 5,
      },
    });

    assert.equal(result.availableQuantity, 4);
    assert.equal(result.isLowStock, true);
  });
});
