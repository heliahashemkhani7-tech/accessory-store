import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  inventoryChangeSchema,
  inventoryAdjustmentSchema,
  inventoryFiltersSchema,
  inventoryVariantIdSchema,
  updateLowStockThresholdSchema,
} from "./inventory.schema";

describe("inventoryChangeSchema", () => {
  it("accepts a positive integer quantity", () => {
    assert.equal(
      inventoryChangeSchema.safeParse({ quantity: "5" }).success,
      true,
    );
  });

  it("rejects zero, negative and decimal quantities", () => {
    for (const quantity of [0, -1, 1.5]) {
      assert.equal(
        inventoryChangeSchema.safeParse({ quantity }).success,
        false,
      );
    }
  });

  it("trims optional note and referenceId", () => {
    const result = inventoryChangeSchema.parse({
      quantity: 5,
      note: "  manual update  ",
      referenceId: "  REF-123  ",
    });

    assert.equal(result.note, "manual update");
    assert.equal(result.referenceId, "REF-123");
  });

  it("rejects notes longer than 2000 characters", () => {
    assert.equal(
      inventoryChangeSchema.safeParse({
        quantity: 1,
        note: "a".repeat(2001),
      }).success,
      false,
    );
  });
});

describe("inventoryAdjustmentSchema", () => {
  it("accepts zero as a valid inventory quantity", () => {
    assert.equal(
      inventoryAdjustmentSchema.safeParse({ newQuantity: 0 }).success,
      true,
    );
  });

  it("rejects negative and decimal quantities", () => {
    for (const newQuantity of [-1, 1.5]) {
      assert.equal(
        inventoryAdjustmentSchema.safeParse({ newQuantity }).success,
        false,
      );
    }
  });
});

describe("inventoryFiltersSchema", () => {
  it("applies pagination defaults", () => {
    const result = inventoryFiltersSchema.parse({});

    assert.equal(result.page, 1);
    assert.equal(result.limit, 10);
    assert.equal(result.lowStockOnly, false);
  });

  it("converts lowStockOnly string values to booleans", () => {
    assert.equal(
      inventoryFiltersSchema.parse({ lowStockOnly: "true" }).lowStockOnly,
      true,
    );

    assert.equal(
      inventoryFiltersSchema.parse({ lowStockOnly: "false" }).lowStockOnly,
      false,
    );
  });

  it("rejects invalid pagination values", () => {
    assert.equal(
      inventoryFiltersSchema.safeParse({ page: 0 }).success,
      false,
    );

    assert.equal(
      inventoryFiltersSchema.safeParse({ limit: 101 }).success,
      false,
    );
  });

  it("trims search text", () => {
    assert.equal(
      inventoryFiltersSchema.parse({ search: "  ring  " }).search,
      "ring",
    );
  });
});

describe("updateLowStockThresholdSchema", () => {
  it("accepts zero and positive integer thresholds", () => {
    assert.equal(
      updateLowStockThresholdSchema.safeParse({ threshold: 0 }).success,
      true,
    );

    assert.equal(
      updateLowStockThresholdSchema.safeParse({ threshold: "5" }).success,
      true,
    );
  });

  it("rejects negative and decimal thresholds", () => {
    for (const threshold of [-1, 1.5]) {
      assert.equal(
        updateLowStockThresholdSchema.safeParse({ threshold }).success,
        false,
      );
    }
  });
});

describe("inventoryVariantIdSchema", () => {
  it("rejects an empty variant ID", () => {
    assert.equal(
      inventoryVariantIdSchema.safeParse({ variantId: "" }).success,
      false,
    );
  });
});
