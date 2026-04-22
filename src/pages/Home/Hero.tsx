// src/components/Hero/Hero.tsx
import React from 'react';
import Button from '@/components/Button/Button';
import { MoveUpRight } from 'lucide-react';
import CommonWrapper from '@/common/CommonWrapper';
import { Link } from 'react-router-dom';

interface HeroProps {
  heroData?: {
    _id: string;
    title?: string;
    description?: string;
    image: string;
    buttonText?: string;
    buttonLink?: string;
    overlayOpacity: number;
    order: number;
  };
}

const Hero: React.FC<HeroProps> = ({ heroData }) => {
  // Default fallback data
  const defaultHero = {
    title: 'Experience Top-Notch Healthcare Products with Ease',
    description:
      'Shop the best products online with seamless delivery and secure transactions. Your trusted destination for premium products across all categories.',
    image: '/default-hero.jpg',
    buttonText: 'Start Shopping Now',
    buttonLink: '/shop',
    overlayOpacity: 0.6,
  };

  const hero = heroData || defaultHero;

  console.log(hero);

  // Check if button should be displayed
  const hasButton = hero.buttonText && hero.buttonLink;

  return (
    <section
      className="relative w-full h-[300px] pb-10 bg-center bg-cover bg-no-repeat"
      style={{ backgroundImage: `url(${hero.image})` }}
    >
      <div
        className="absolute inset-0 bg-black"
        style={{ opacity: hero.overlayOpacity || 0.6 }}
      />

      <CommonWrapper>
        {/* FORCE TOP PLACEMENT */}
        <div className="relative z-10 flex flex-col items-start w-full md:w-2/3 pt-10">
          {hero.title && (
            <h1 className="font-montserrat text-start text-xl sm:text-2xl md:text-3xl font-semibold text-white uppercase leading-snug md:leading-[120%] mb-6">
              {hero.title}
            </h1>
          )}

          {hero.description && (
            <p className="font-montserrat text-gray-300 sm:text-lg text-lg mb-10 max-w-2xl">
              {hero.description}
            </p>
          )}

          {hasButton && (
            <Link to={hero.buttonLink!}>
              <Button className="font-montserrat text-base sm:text-lg text-gray-100 flex items-center gap-2">
                {hero.buttonText}
                <MoveUpRight />
              </Button>
            </Link>
          )}
        </div>
      </CommonWrapper>
    </section>
  );
};

export default Hero;