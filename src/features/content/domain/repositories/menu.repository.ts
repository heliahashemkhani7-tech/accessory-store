import type {
  MenuEntity,
  MenuItemEntity,
  MenuWithItemsEntity,
} from "../entities/menu.entity";

export type CreateMenuInput = {
  name: string;
  location: string;
  isActive?: boolean;
};

export type UpdateMenuInput = Partial<CreateMenuInput>;

export type CreateMenuItemInput = {
  title: string;
  url: string;
  parentId?: string | null;
  sortOrder?: number;
  isActive?: boolean;
};

export type UpdateMenuItemInput = Partial<CreateMenuItemInput>;

export interface MenuRepository {
  findMany(includeInactive?: boolean): Promise<MenuWithItemsEntity[]>;
  findById(id: string): Promise<MenuWithItemsEntity | null>;
  findByLocation(location: string): Promise<MenuWithItemsEntity | null>;
  create(input: CreateMenuInput): Promise<MenuEntity>;
  update(id: string, input: UpdateMenuInput): Promise<MenuEntity>;
  delete(id: string): Promise<MenuEntity>;

  findItemById(menuId: string, itemId: string): Promise<MenuItemEntity | null>;
  findItemsByMenuId(menuId: string): Promise<MenuItemEntity[]>;
  createItem(menuId: string, input: CreateMenuItemInput): Promise<MenuItemEntity>;
  updateItem(menuId: string, itemId: string, input: UpdateMenuItemInput): Promise<MenuItemEntity>;
  deleteItem(menuId: string, itemId: string): Promise<MenuItemEntity>;
}
