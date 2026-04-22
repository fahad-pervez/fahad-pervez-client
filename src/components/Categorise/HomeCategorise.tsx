import { useState } from "react";
import CommonWrapper from "@/common/CommonWrapper";
import { useGetAllCategoriesQuery } from "@/Redux/Features/categories/categories.api";
import { NavLink } from "react-router-dom";
import { Spinner } from "../ui/spinner";

interface Category {
  _id: number;
  categoryName: string;
  imageUrl: string;
}

const HomeCategories = () => {
  const { data: categories, isLoading } = useGetAllCategoriesQuery({});
  const [showAll, setShowAll] = useState(false);

  if (isLoading) {
    return (
      <div className="h-96 flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const categoriesToDisplay = showAll
    ? categories?.data
    : categories?.data?.slice(0, 12);

  const hasMoreCategories = categories?.data?.length > 12;

  return (
    <div className="pt-20 px-6 md:px-0">
      <CommonWrapper className="space-y-12">
        <h3 className="capitalize text-website-color-blue font-semibold">
          Shop By Categories
        </h3>

        <div className="flex flex-wrap gap-5 items-center justify-center md:justify-between">
          {categoriesToDisplay?.map((category: Category) => (
            <NavLink key={category._id} to={`/shop?category=${category._id}`}>
              <div className="p-3 w-48 h-full cursor-pointer group">
                <div className="flex flex-col items-center justify-center w-full h-full space-y-4">
                  <div className="flex items-center justify-center overflow-hidden size-36 rounded-full bg-gray-300 group-hover:border group-hover:border-gray-400">
                    <img
                      src={category.imageUrl}
                      alt={category.categoryName}
                      className="size-34 rounded-full object-cover"
                    />
                  </div>
                  <h3 className="text-center text-sm font-bold p-1 text-gray-800 leading-tight group-hover:underline line-clamp-2">
                    {category.categoryName}
                  </h3>
                </div>
              </div>
            </NavLink>
          ))}
        </div>

        {hasMoreCategories && (
          <div className="flex justify-center">
            <button
              onClick={() => setShowAll(!showAll)}
              className="px-6 py-2 cursor-pointer bg-blue-500 text-white font-semibold rounded-lg hover:bg-opacity-90 transition-all"
            >
              {showAll ? "Show Less" : "Show All Categories"}
            </button>
          </div>
        )}
      </CommonWrapper>
    </div>
  );
};

export default HomeCategories;