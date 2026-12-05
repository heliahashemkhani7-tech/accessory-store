export type MenuItemEntity = {
  id: string;
  menuId: string;
  title: string;
  url: string;
  parentId: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type MenuEntity = {
  id: string;
  name: string;
  location: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type MenuWithItemsEntity = MenuEntity & {
  items: MenuItemEntity[];
};

export type MenuTreeItem = MenuItemEntity & {
  children: MenuTreeItem[];
};
