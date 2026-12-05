import { AppError } from "@/shared/errors/app-error";
import {
  ERROR_CODES,
  type ErrorCode,
} from "@/shared/errors/error-codes";
import type {
  MenuRepository,
  CreateMenuInput,
  UpdateMenuInput,
  CreateMenuItemInput,
  UpdateMenuItemInput,
} from "../../domain/repositories/menu.repository";
import type {
  MenuItemEntity,
  MenuTreeItem,
} from "../../domain/entities/menu.entity";

function menuError(
  message: string,
  statusCode: number,
  code: ErrorCode = statusCode === 404
    ? ERROR_CODES.NOT_FOUND
    : ERROR_CODES.VALIDATION_ERROR,
) {
  return new AppError({ code, message, statusCode });
}

function buildMenuTree(items: MenuItemEntity[]): MenuTreeItem[] {
  const itemMap = new Map<string, MenuTreeItem>();

  for (const item of items) {
    if (item.isActive) {
      itemMap.set(item.id, { ...item, children: [] });
    }
  }

  const roots: MenuTreeItem[] = [];

  for (const item of itemMap.values()) {
    if (!item.parentId) {
      roots.push(item);
      continue;
    }

    const parent = itemMap.get(item.parentId);

    if (parent) {
      parent.children.push(item);
    }
  }

  return roots;
}

export class ManageMenusUseCase {
  constructor(private readonly repository: MenuRepository) {}

  list(includeInactive = false) {
    return this.repository.findMany(includeInactive);
  }

  async getById(id: string) {
    const menu = await this.repository.findById(id);

    if (!menu) {
      throw menuError("Menu was not found.", 404);
    }

    return menu;
  }

  async getPublicByLocation(location: string) {
    const menu = await this.repository.findByLocation(location);

    if (!menu || !menu.isActive) {
      throw menuError("Menu was not found.", 404);
    }

    return {
      ...menu,
      items: buildMenuTree(menu.items),
    };
  }

  private async ensureLocationAvailable(
    location: string,
    excludeId?: string,
  ) {
    const existing = await this.repository.findByLocation(location);

    if (existing && existing.id !== excludeId) {
      throw menuError(
        "A menu with this location already exists.",
        409,
        ERROR_CODES.CONFLICT,
      );
    }
  }

  async create(input: CreateMenuInput) {
    await this.ensureLocationAvailable(input.location);
    return this.repository.create(input);
  }

  async update(id: string, input: UpdateMenuInput) {
    await this.getById(id);

    if (input.location !== undefined) {
      await this.ensureLocationAvailable(input.location, id);
    }

    return this.repository.update(id, input);
  }

  async delete(id: string) {
    await this.getById(id);
    return this.repository.delete(id);
  }

  private async getItem(menuId: string, itemId: string) {
    const item = await this.repository.findItemById(menuId, itemId);

    if (!item) {
      throw menuError("Menu item was not found.", 404);
    }

    return item;
  }

  private async validateParent(
    menuId: string,
    itemId: string | undefined,
    parentId: string | null,
  ) {
    if (parentId === null) return;

    const parent = await this.repository.findItemById(menuId, parentId);

    if (!parent) {
      throw menuError(
        "Parent item must belong to the same menu.",
        400,
      );
    }

    if (itemId && parentId === itemId) {
      throw menuError("A menu item cannot be its own parent.", 400);
    }

    if (!itemId) return;

    const items = await this.repository.findItemsByMenuId(menuId);
    const descendants = new Set<string>();
    const pending = [itemId];

    while (pending.length > 0) {
      const currentId = pending.pop()!;

      for (const item of items) {
        if (item.parentId === currentId && !descendants.has(item.id)) {
          descendants.add(item.id);
          pending.push(item.id);
        }
      }
    }

    if (descendants.has(parentId)) {
      throw menuError(
        "A menu item cannot be moved under one of its descendants.",
        400,
      );
    }
  }

  async createItem(menuId: string, input: CreateMenuItemInput) {
    await this.getById(menuId);

    if (input.parentId !== undefined && input.parentId !== null) {
      await this.validateParent(menuId, undefined, input.parentId);
    }

    return this.repository.createItem(menuId, input);
  }

  async updateItem(
    menuId: string,
    itemId: string,
    input: UpdateMenuItemInput,
  ) {
    await this.getItem(menuId, itemId);

    if (input.parentId !== undefined) {
      await this.validateParent(menuId, itemId, input.parentId);
    }

    return this.repository.updateItem(menuId, itemId, input);
  }

  async deleteItem(menuId: string, itemId: string) {
    await this.getItem(menuId, itemId);

    const items = await this.repository.findItemsByMenuId(menuId);
    const hasChildren = items.some((item) => item.parentId === itemId);

    if (hasChildren) {
      throw menuError(
        "Move or delete child items before deleting this item.",
        409,
        ERROR_CODES.CONFLICT,
      );
    }

    return this.repository.deleteItem(menuId, itemId);
  }
}
