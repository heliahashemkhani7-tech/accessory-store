export type BannerEntity = {
  id: string;
  title: string | null;
  subtitle: string | null;
  image: string;
  mediaId: string | null;
  link: string | null;
  isActive: boolean;
  sortOrder: number;
  startsAt: Date | null;
  endsAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};
