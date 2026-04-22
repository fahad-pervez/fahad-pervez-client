import BestSeller from "@/components/BestSeller/BestSeller";
import HomeCategories from "@/components/Categorise/HomeCategorise";
import Autoplay from "embla-carousel-autoplay";
import Hero from "./Hero";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { useEffect } from "react";
import { useRefreshTokenMutation } from "@/Redux/Features/auth/auth.api";
import { useGetAllHeroesQuery } from "@/Redux/Features/cms/cmsApi";
import SpecialProduct from "@/components/SpecialProduct/SpeicalProduct";
import TrendingNow from "@/components/TrendingNow/TrendingNow";
import CommonWrapper from "@/common/CommonWrapper";
import BrandsOfTheWeek from "@/components/BrandOfTheWeek/BrandOfTheWeek";
import MedItemsLive from "@/components/MedItemsLive/MedItemsLive";

const Home = () => {
  const [refreshToken] = useRefreshTokenMutation();
  const { data: heroData, isLoading: isHeroLoading } = useGetAllHeroesQuery();

  useEffect(() => {
    (async () => {
      try {
        await refreshToken(null).unwrap();
      } catch {
        // Handle error silently
      }
    })();
  }, [refreshToken]);

  // Get heroes from CMS or use default fallback
  const heroes = heroData?.data || [];

  return (
    <>
      <div className="bg-[#F1F5F8]">
        {isHeroLoading ? (
          <div className="w-full h-[500px] bg-gray-200 animate-pulse flex items-center justify-center">
            <p className="text-gray-500">Loading...</p>
          </div>
        ) : heroes.length > 0 ? (
          <Carousel
            orientation="horizontal"
            plugins={[
              Autoplay({
                delay: 5000,
              }),
            ]}
          >
            <CarouselContent>
              {heroes.map((hero: any) => (
                <CarouselItem key={hero._id}>
                  <Hero heroData={hero} />
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        ) : (
          <div className="w-full h-[500px] bg-gray-100 flex items-center justify-center">
            <div className="text-center">
              <p className="text-gray-600 text-lg mb-2">No hero sections found</p>
              <p className="text-gray-500 text-sm">Please add hero sections from the admin dashboard</p>
            </div>
          </div>
        )}

        {/* Other Sections */}
        <SpecialProduct />
        <CommonWrapper>
          <hr className="border border-gray-200 mt-20" />
        </CommonWrapper>
        <HomeCategories />
        <CommonWrapper>
          <hr className="border border-gray-200 mt-20" />
        </CommonWrapper>
        <TrendingNow />
        <CommonWrapper>
          <hr className="border border-gray-200 mt-20" />
        </CommonWrapper>
        <BestSeller />
        <CommonWrapper>
          <hr className="border border-gray-200 mt-20" />
        </CommonWrapper>
        <BrandsOfTheWeek />
        <CommonWrapper>
          <hr className="border border-gray-200 mt-20" />
        </CommonWrapper>
        <div className="pt-10 pb-20">
          <MedItemsLive />
        </div>
      </div>
    </>
  );
};

export default Home;