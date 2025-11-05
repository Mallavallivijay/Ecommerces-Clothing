import { useState, useEffect } from 'react';
import { useRef,  useCallback} from "react";
import axios from 'axios';
import { CategorySidebar, ProductsGrid } from './ProductsGrid';
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { FaSearch } from "react-icons/fa";
import PageLoader from '../Services/PageLoader';

export function ProductsPage() {
  const [allProducts, setAllProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [subCategories, setSubCategories] = useState([]);
  const [priceRange, setPriceRange] = useState([0, 10000]);
  const [priceFilter, setPriceFilter] = useState([0, 10000]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [showPageLoader, setShowPageLoader] = useState(true);
  const itemsPerPage = 10;
   const [keyword, setKeyword] = useState("");
   const gridRef = useRef();


   useEffect(() => {
  const timer = setTimeout(() => {
    setShowPageLoader(false);
  }, 1000); // Adjust duration as needed

  return () => clearTimeout(timer);
}, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `http://inspirecart-dev.gruhapandittuitions.com/ecommerce/api/product/allProducts?page=${page}&size=${itemsPerPage}`
        );
        const responseData = response.data;
        setAllProducts(responseData.data);
        setFilteredProducts(responseData.data);
        setTotalCount(responseData.totalCount);
        
        // Extract subcategoriesnames
        const uniqueNames = [
          ...new Set(responseData.data.map((p) => p.subCategoryName).filter(Boolean)),
        ];
        setSubCategories(uniqueNames.map(name => ({ name })));
        
        // Set price range and extracting price form fetchproducts
        const prices = responseData.data.map(product => product.price);
        const maxPrice = Math.max(...prices);
        setPriceRange([0, maxPrice]);
        setPriceFilter([0, maxPrice]);
        
      } catch (err) {
        setError(err.message);
      } finally {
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

  //  filters when category or price changes
  useEffect(() => {
    let filtered = [...allProducts];
    
    if (selectedCategory) {
      filtered = filtered.filter(product => 
        product.subCategoryName === selectedCategory
      );
    }
    
    filtered = filtered.filter(product => 
      product.price >= priceFilter[0] && product.price <= priceFilter[1]
    );
    
    setFilteredProducts(filtered);
  }, [selectedCategory, priceFilter, allProducts]);

  const handleCategorySelect = (category) => {
    setSelectedCategory(selectedCategory === category ? null : category);
  };

  const handlePriceChange = (newValue) => {
    setPriceFilter(newValue);
  };

  const totalPages = Math.ceil(totalCount / itemsPerPage);

    if (showPageLoader) return <PageLoader />;

  return (
    <div className="bg-gray-50 min-h-screen px-2">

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
      <section className="mt-12 flex flex-col md:flex-row gap-6">
        <CategorySidebar 
          subCategories={subCategories}
          priceRange={priceRange}
          onPriceChange={handlePriceChange}
          onCategorySelect={handleCategorySelect}
          selectedCategory={selectedCategory}
        />
        <ProductsGrid 
          products={filteredProducts} 
          loading={loading} 
          error={error} 
        />
      </section>

      {totalPages > 1 && (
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
      )}
    </div>
  );
}