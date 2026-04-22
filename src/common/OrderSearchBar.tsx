import { useState } from "react";
import { X } from "lucide-react";

interface OrderSearchBarProps {
  tableType: string;
  onSearch: (searchTerm: string) => void;
}

export default function OrderSearchBar(props: OrderSearchBarProps) {
  const [searchValue, setSearchValue] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    props.onSearch(searchValue.trim());
  };

  const handleClearSearch = () => {
    setSearchValue("");
    props.onSearch("");
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchValue(value);
    
    // Optional: Real-time search as user types (debounced would be better)
    // props.onSearch(value.trim());
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSearch} className="flex bg-light-background rounded-2xl items-stretch gap-3 w-full">
        {/* Search Input */}
        <div className="relative flex-1 min-w-0 h-full">
          <input
            type="text"
            placeholder="Search by product name, SKU, or company..."
            value={searchValue}
            onChange={handleInputChange}
            className="w-full h-12 pl-4 pr-20 text-sm text-gray-700 placeholder-gray-400 bg-white rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          
          {/* Clear Button */}
          {searchValue && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="absolute right-12 top-0 h-12 w-10 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          
          {/* Search Button */}
          <button
            type="submit"
            className="cursor-pointer absolute right-0 top-0 h-12 py-5 w-20 flex items-center justify-center bg-blue-500 rounded-r-2xl hover:bg-blue-600 transition-colors"
            aria-label="Search"
          >
            <p className="text-white">Search</p>
          </button>
        </div>
      </form>
    </div>
  );
}