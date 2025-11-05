import { FaChevronRight, FaFilter } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Slider from '@mui/material/Slider';


const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const handleBuyProduct = () => {
    navigate(`/buy-product/${product.productId}`, { state: { product } });
  };

  return (
    <div
      className="bg-white p-4 rounded shadow hover:shadow-lg transition cursor-pointer"
      onClick={handleBuyProduct}
    >
      <img
        src={product.imgUrl}
        alt={product.productName}
        className="w-full h-64 object-cover rounded mb-3"
      />
      <h3 className="text-sm font-medium">{product.productName}</h3>
      <p className="text-xs text-gray-500 mb-1">{product.categoryName}</p>
      <span className="text-sm font-semibold">Rs. {product.price}</span>
    </div>
  );
};

export const ProductsGrid = ({ products, loading, error }) => {
  if (loading)
    return (
      <div className="flex-1 flex items-center justify-center">Loading...</div>
    );
  if (error)
    return (
      <div className="flex-1 flex items-center justify-center text-red-500">
        Error: {error}
      </div>
    );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 flex-1">
      {products.map((product) => (
        <ProductCard key={product.productId} product={product} />
      ))}
    </div>
  );
};

export const CategorySidebar = ({
  subCategories = [],
  priceRange,
  onPriceChange,
  onCategorySelect,
  selectedCategory,
  scrollToGrid,
}) => {
  const [value, setValue] = useState([0, 10000]);
  const [showMobileFilter, setShowMobileFilter] = useState(false);

  useEffect(() => {
    setValue(priceRange);
  }, [priceRange]);

  const handleCategoryClick = (name) => {
    onCategorySelect(name);
    if (scrollToGrid) scrollToGrid();
    setShowMobileFilter(false);
  };
  const handleSliderChange = (event, newValue) => {
    setValue(newValue);
  };

  const handleSliderCommit = (_, newValue) => {
    onPriceChange(newValue);
    if (scrollToGrid) scrollToGrid();
    // Delay before closing drawer
    setTimeout(() => setShowMobileFilter(false), 600);
  };


  return (
    <>
      {/* Mobile Filter Button */}
      <div className="md:hidden flex justify-end mb-4">
        <button
          onClick={() => setShowMobileFilter(true)}
          className="flex items-center bg-pink-600 text-white px-3 py-2 rounded shadow"
        >
          <FaFilter className="mr-2" /> Filter
        </button>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden md:block bg-white p-4 shadow rounded w-full md:w-64 max-h-[auto] overflow-hidden">
        <SidebarContent
          subCategories={subCategories}
          selectedCategory={selectedCategory}
          handleCategoryClick={handleCategoryClick}
          value={value}
          handleSliderChange={handleSliderChange}
          handleSliderCommit={handleSliderCommit}
          priceRange={priceRange}
        />
      </aside>

      {/* 📱 Mobile Drawer - keep within sidebar width, not full screen */}
      {showMobileFilter && (
        <div className="fixed right-0 top-0 h-full z-50 flex md:hidden">
          <div className="bg-white w-64 h-full p-3 shadow-lg animate-slide-in">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Filter</h2>
              <button
                onClick={() => setShowMobileFilter(false)}
                className="text-xs text-gray-500 hover:text-red-500"
              >
                Close
              </button>
            </div>
            <SidebarContent
              subCategories={subCategories}
              selectedCategory={selectedCategory}
              handleCategoryClick={handleCategoryClick}
              value={value}
              handleSliderChange={handleSliderChange}
              handleSliderCommit={handleSliderCommit}
              priceRange={priceRange}
            />
          </div>
        </div>
      )}
    </>
  );
};


// Extracted Sidebar UI
const SidebarContent = ({
  subCategories,
  selectedCategory,
  handleCategoryClick,
  value,
  handleSliderChange,
  handleSliderCommit,
  priceRange,
}) => (
  <div>
    <h2 className="text-lg font-semibold mb-2 ">Categories</h2>
    <ul className="space-y-2">
      {subCategories.map((sub) => (
        <li
          key={sub.name}
          className={`flex items-center text-gray-700 hover:text-pink-600 cursor-pointer transition ${
            selectedCategory === sub.name ? "text-pink-600 font-medium" : ""
          }`}
          onClick={() => handleCategoryClick(sub.name)}
        >
            <span className="flex-1">{sub.name}</span>
          <FaChevronRight className="ml-2 text-xs" />
        </li>
      ))}
    </ul>

    <div className="mt-6">
      <h2 className="text-lg font-semibold mb-4">Price Range</h2>
      <Slider
      getAriaLabel={() => "Price range"}
        value={value}
        onChange={handleSliderChange}
        onChangeCommitted={handleSliderCommit}
        valueLabelDisplay="auto"
        min={priceRange[0]}
        max={priceRange[1]}
        valueLabelFormat={(value) => `Rs. ${value}`}
      />
      <div className="flex justify-between text-xs text-gray-500 mt-2">
        <span className="text-sm font-semibold border px-3 py-2 border-pink-600 rounded-lg">
          Rs. {value[0]}
        </span>
        <span className="text-sm font-semibold border px-3 py-2 border-pink-600 rounded-lg">
          Rs. {value[1]}
        </span>
      </div>
    </div>
  
  </div>
);
