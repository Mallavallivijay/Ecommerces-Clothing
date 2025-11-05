import { useState, useEffect} from "react";
import { useRef,  useCallback} from "react";
import { FaChevronLeft, FaChevronRight} from "react-icons/fa";
import { FaSearch } from "react-icons/fa";
import { CategorySidebar, ProductsGrid } from "./ProductsGrid";
import axios from "axios";
import { toast } from "react-hot-toast";
import PageLoader from "../Services/PageLoader"; 
import DEFAULT_BANNER from "../../assets/Deafult_Banner.png"; // Adjust path as needed


// const DEFAULT_BANNER = "src/assets/website_desktop_banners_4.webp"; //  Added default banner path

const BannerCarousel = () => {
  const [banners, setBanners] = useState([]);
  const [index, setIndex] = useState(0);
 const [showPageLoader, setShowPageLoader] = useState(true);
    

 useEffect(() => {
  const timer = setTimeout(() => {
    setShowPageLoader(false);
  }, 1000); // Adjust duration as needed

  return () => clearTimeout(timer);
}, []);

  const fetchBanners = async () => {
    try {
      const response = await axios.get(`http://inspirecart-dev.gruhapandittuitions.com/ecommerce/api/banner/currentDate`);
      // const response = await axios.get(`http://192.168.0.116:8080/ecommerce/api/banner/currentDate`);
      if (response.status === 200 && Array.isArray(response.data.data)) {
        const data = response.data.data;
        setBanners(data.length > 0 ? data : [{ imageUrl: DEFAULT_BANNER }]);
      } else {
        toast.error("No banners found.");
        setBanners([{ imageUrl: DEFAULT_BANNER }]); 
      }
    } catch (error) {
      toast.error("Error fetching banners!");
      setBanners([{ imageUrl: DEFAULT_BANNER }]); 
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  // Auto slide every 5 seconds if more than 1 banner
  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners]);

  const nextSlide = () => setIndex((prev) => (prev + 1) % banners.length);
  const prevSlide = () => setIndex((prev) => (prev - 1 + banners.length) % banners.length);

  if (!banners.length) {
    return (
      <div className="h-[500px] flex justify-center items-center bg-gray-100 rounded-xl shadow-md">
        <p className="text-gray-500">No banners available</p>
      </div>
    );
  }
 

   if (showPageLoader) return <PageLoader />;

  return (
    <div className="relative w-full h-[200px] sm:h-[400px] md:h-[400px] lg:h-[500px] overflow-hidden rounded-xl shadow-md">
      <img
        src={banners[index]?.imageUrl || banners[index]?.url || DEFAULT_BANNER} 
        alt={`Banner ${index + 1}`}
        className="w-full h-full object-cover transition duration-500"
      />

      {/* Buttons only if more than 1 banner */}
      {banners.length > 1 && (
        <>
          <button
            onClick={prevSlide}
            className="absolute top-1/2 left-4 -translate-y-1/2 bg-white text-gray-700 p-2 rounded-full shadow"
          >
            <FaChevronLeft />
          </button>
          <button
            onClick={nextSlide}
            className="absolute top-1/2 right-4 -translate-y-1/2 bg-white text-gray-700 p-2 rounded-full shadow"
          >
            <FaChevronRight />
          </button>
        </>
      )}

      
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {banners.map((_, i) => (
          <div
            key={i}
            className={`w-3 h-3 rounded-full ${i === index ? "bg-pink-600" : "bg-white border border-gray-300"}`}
          />
        ))}
      </div>
    </div>
  );
};

export default function Home() {
  const [allProducts, setAllProducts] = useState([]); 
  const [filteredProducts, setFilteredProducts] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [subCategories, setSubCategories] = useState([]);
  const [priceRange, setPriceRange] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [priceFilter, setPriceFilter] = useState([0, 10000]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [keyword, setKeyword] = useState("");
   const gridRef = useRef();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `http://inspirecart-dev.gruhapandittuitions.com/ecommerce/api/product/allProducts?page=${page}&size=10`
          // `http://10.192.172.174:8081/ecommerce/api/product/allProducts?page=${page}&size=10`
        );
        const responseData = response.data;
        setAllProducts(responseData.data);
        
        // Initially show all products
        setFilteredProducts(responseData.data);
        
  setTotalPages(Math.ceil(responseData.totalCount / 10));
        
        // Extract unique subcategories
        const uniqueNames = [
          ...new Set(responseData.data.map((p) => p.subCategoryName).filter(Boolean)),
        ];
        const uniqueSubCategories = uniqueNames.map(name => ({ name }));
        setSubCategories(uniqueSubCategories);
        
        // const pricceList =[
        //   ...new Set(responseData.data.map((price) => price.price).filter(Boolean))]
        // setPriceRange(pricceList);

        // Extract prices for slider range
        const prices = responseData.data.map(product => product.price);
        const maxPrice = Math.max(...prices);
        setPriceRange([0, maxPrice]);
        setPriceFilter([0, maxPrice]);

        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchProducts();
  }, [page]);

 const searchTimeout = useRef(null);

  const debouncedSearch = useCallback((searchTerm) => {
    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
    }

    searchTimeout.current = setTimeout(async () => {
      try {
        if (searchTerm.trim()) {
          setLoading(true);
          // Step 1: Search by keyword
          const searchResponse = await axios.get(
            `http://inspirecart-dev.gruhapandittuitions.com/ecommerce/api/search/getAllProducts?keyword=${searchTerm}`
          );
          const searchResults = searchResponse.data;
          if (Array.isArray(searchResults) && searchResults.length > 0) {
            // Step 2: Use subCategoryId from first result to fetch related products
            const subCategoryId = searchResults[0].subCategoryId;
            if (subCategoryId) {
              const relatedResponse = await axios.get(
                `http://inspirecart-dev.gruhapandittuitions.com/ecommerce/api/product/relatedProducts/${subCategoryId}`
              );
              const relatedProducts = relatedResponse.data.data;
              // Map related products to expected structure if needed
              let products = relatedProducts;
              if (Array.isArray(products)) {
                products = products.map(item => ({
                  productId: item.productId, // fallback to id if productId is missing
                  productName: item.productName || "",
                  imgUrl: item.imgUrl || "",
                  price: item.price || 0,
                  subCategoryName: item.subCategoryName || "",
                  categoryName: item.categoryName || "",
                }));
              }
              setFilteredProducts(products);
            } else {
              setFilteredProducts([]);
            }
          } else {
            setFilteredProducts([]);
          }
          setLoading(false);
        } else {
          // if search is empty → reset to all products
          setFilteredProducts(allProducts);
        }
      } catch (err) {
        setError("Search failed");
        setLoading(false);
      }
    }, 400); // debounce delay
  }, [allProducts]);

  useEffect(() => {
    debouncedSearch(keyword);
  }, [keyword, debouncedSearch]);

  // Apply filters whenever category selection or price range changes
  useEffect(() => {
    const applyFilters = () => {
      let filtered = [...allProducts];
      
      // Apply category filter if selected
      if (selectedCategory) {
        filtered = filtered.filter(product => 
          product.subCategoryName === selectedCategory
        );
      }
      
      // Apply price filter
      filtered = filtered.filter(product => 
        product.price >= priceFilter[0] && product.price <= priceFilter[1]
      );
      
      setFilteredProducts(filtered);
    };

    applyFilters();
  }, [selectedCategory, priceFilter, allProducts]);

  const handleCategorySelect = (category) => {
    setSelectedCategory(selectedCategory === category ? null : category);
  };

  const handlePriceChange = (newValue) => {
    setPriceFilter(newValue);
  };

  return (
    <div className="bg-gray-50 min-h-screen px-2">
      <BannerCarousel />

      <div className="flex justify-center mt-6 mb-4">
        <div className="flex items-center border rounded-lg px-3 py-2 shadow-sm w-full md:w-1/2 bg-white">
          <FaSearch className="text-gray-400 mr-2" />
          <input
            type="text"
            placeholder="Search products..."
            className="flex-1 outline-none text-sm"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
      </div>
      <section className="mt-8 flex flex-col md:flex-row gap-6">
        <CategorySidebar 
          subCategories={subCategories}
          priceRange={priceRange}
          onPriceChange={handlePriceChange}
          onCategorySelect={handleCategorySelect}
          selectedCategory={selectedCategory}
          scrollToGrid={() => {
            gridRef.current?.scrollIntoView({ behavior: "smooth" });
          }}
        />
        <div ref={gridRef} className="w-full">
        <ProductsGrid 
          products={filteredProducts} 
          loading={loading} 
          error={error} 
        /> 
        </div>         
      </section>

      <div className="flex justify-end mt-4 gap-2 items-center">
        <button
          onClick={() => setPage(p => Math.max(p - 1, 0))}
          disabled={page === 0}
          className="px-3 py-1 rounded bg-gray-100 text-gray-600 hover:bg-blue-500 hover:text-white text-sm flex items-center disabled:opacity-50"
        >
          <FaChevronLeft className="mr-1" /> Previous
        </button>
        <span className="text-sm text-gray-500 px-2">
          Page {page + 1} of {totalPages}
        </span>
        <button
          onClick={() => setPage(p => p + 1)}
          disabled={page >= totalPages - 1}
          className="px-3 py-1 rounded bg-gray-100 text-gray-600 hover:bg-blue-500 hover:text-white text-sm flex items-center disabled:opacity-50"
        >
          Next <FaChevronRight className="ml-1" />
        </button>
      </div>
    </div>
  );
}
