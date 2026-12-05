import { PrismaBannerRepository } from "./infrastructure/repositories/prisma-banner.repository";
import { ManageBannersUseCase } from "./application/use-cases/manage-banners.use-case";

const bannerRepository = new PrismaBannerRepository();

export const bannerModule = new ManageBannersUseCase(bannerRepository);
