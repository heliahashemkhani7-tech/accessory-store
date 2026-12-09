import { PrismaBannerRepository } from "./infrastructure/repositories/prisma-banner.repository";
import { ManageBannersUseCase } from "./application/use-cases/manage-banners.use-case";
import { mediaModule } from "@/features/media/media.module";

const bannerRepository = new PrismaBannerRepository();

export const bannerModule = new ManageBannersUseCase(bannerRepository, mediaModule.verify);
