import { useState, useEffect } from "react";
import axiosInstance from "../../Services/axiosInstance";
import { useLocation, useNavigate } from "react-router-dom";
import Backbutton from '../../BackButton'
import toast from "react-hot-toast";
import { 
  Edit3, 
  Trash2, 
  Eye, 
  Search, 
  Filter, 
  Grid3X3, 
  List, 
  TrendingUp,
  ShoppingBag,
  Plus,
  MoreVertical,
  Heart
} from "lucide-react";

function ProductsView() {
  const [products, setProducts] = useState([]);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const location = useLocation();
  const navigate = useNavigate();
  const productName = location.state?.productName || "";
  const encodedProductName = encodeURIComponent(productName);

  const productShowcase = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get(`product/${encodedProductName}`);
      setProducts(response.data.data || []);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch products';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    
    try {
      await axiosInstance.delete(`product/${productId}`);
      toast.success('Product deleted successfully');
      productShowcase();
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to delete product';
      toast.error(errorMessage);
    }
  };
  
  const onView = (product) => {
    navigate(`/admin/addproduct/${product.productId}/view`);
  };

  // const onEdit = (product) => {
  //   navigate(`/admin/addproduct/${product.productId}/edit`);
  // };

  // const toggleProductSelection = (productId) => {
  //   setSelectedProducts(prev => 
  //     prev.includes(productId) 
  //       ? prev.filter(id => id !== productId)
  //       : [...prev, productId]
  //   );
  // };

  const filteredProducts = products.filter(product =>
    product.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.color?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.subCategoryName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    productShowcase();
  }, [productName]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="flex items-center justify-center h-96">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
            <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-r-purple-600 rounded-full animate-spin animation-delay-150"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 mt-14 ">
    
      {/* Enhanced Header */}
      <div className="bg-white/80 backdrop-blur-xl border-b border-white/20 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-center space-x-4">

              <Backbutton size={30}/><div className="p-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl shadow-lg">
                  <ShoppingBag className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                  Product Catalog
                </h1>
                {productName && (
                  <p className="text-gray-600 mt-1">
                    Viewing products for: <span className="font-semibold ml-1">{productName}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Stats Cards */}
            <div className="flex gap-4">
              <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-4 border border-white/20 shadow-sm">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-green-100 rounded-xl">
                    <TrendingUp className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Products</p>
                    <p className="text-2xl font-bold text-gray-900">{products.length}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Search and Controls */}
          <div className="flex flex-col sm:flex-row gap-4 mt-6">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-700" />
              <input
                type="text"
                placeholder="Search products by name, color"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white/60 backdrop-blur-sm border border-zinc-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/30 transition-all duration-200"
              />
            </div>
            
            <div className="flex gap-3">
              {/* <button className="px-6 py-3 bg-white/60 backdrop-blur-sm border border-white/20 rounded-2xl hover:bg-white/80 transition-all duration-200 flex items-center space-x-2">
                <Filter className="h-5 w-5 text-gray-600" />
                <span className="text-gray-700 font-medium">Filter</span>
              </button>
               */}
              <div className="flex bg-white/60 backdrop-blur-sm border border-white/20 rounded-2xl p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  aria-label="grid view"
                  title="grid view"
                  className={`p-2 rounded-xl transition-all duration-200 ${
                    viewMode === 'grid' 
                      ? 'bg-blue-600 text-white shadow-sm' 
                      : 'text-gray-600 hover:bg-white/50'
                  }`}
                >
                  <Grid3X3 className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  aria-label="list view"
                  title="list view"
                  className={`p-2 rounded-xl transition-all duration-200 ${
                    viewMode === 'list' 
                      ? 'bg-blue-600 text-white shadow-sm' 
                      : 'text-gray-600 hover:bg-white/50'
                  }`}
                >
                  <List className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product, index) => (
              <div
                key={product.productId}
                className="group bg-white/70 backdrop-blur-sm rounded-3xl border border-white/20 overflow-hidden hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-500 hover:-translate-y-2"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Action Buttons */}
                <div className="relative p-4">
                  <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-4 group-hover:translate-x-0">
                    <button 
                    data-testid="eye-icon"
                      onClick={() => onView(product)} 
                      className="p-2.5 bg-white/90 backdrop-blur-sm text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all duration-200 shadow-lg hover:shadow-xl"
                      title="View Product"
                    >
                      <Eye size={16} data-testid="eye-icon" />
                    </button>
                    {/* <button 
                      onClick={() => onEdit(product)} 
                      className="p-2.5 bg-white/90 backdrop-blur-sm text-green-600 rounded-xl hover:bg-green-600 hover:text-white transition-all duration-200 shadow-lg hover:shadow-xl"
                      title="Edit Product"
                    >
                      <Edit3 size={16} />
                    </button> */}
                    <button 
                    data-testid="trash-icon"
                      onClick={() => deleteProduct(product.productId)} 
                      className="p-2.5 bg-white/90 backdrop-blur-sm text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all duration-200 shadow-lg hover:shadow-xl"
                      title="Delete Product"
                    >
                      <Trash2 size={16} data-testid="trash-icon" />
                    </button>
                  </div>
                </div>

                {/* Product Info */}
                <div className="p-6 pt-0">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-lg font-bold text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors duration-200">
                      {product.productName}
                    </h3>
                    {/* <button className="p-1 text-gray-400 hover:text-red-500 transition-colors duration-200">
                      <Heart size={18} />
                    </button> */}
                  </div>

                  {/* Product Details */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Color</span>
                      <span className="font-medium text-gray-700">
                        {product.color || "N/A"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Category</span>
                      <span className="font-medium text-gray-700">{product.subCategoryName || "N/A"}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Size</span>
                      <span className="font-medium text-gray-700">{product.size || "N/A"}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Weave</span>
                      <span className="font-medium text-gray-700">{product.weave || "N/A"}</span>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="flex items-center justify-between">
                    <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                      ₹{product.price?.toLocaleString()}
                    </div>
                  </div>

                  {/* Stock Status */}
                  <div className="mt-3 flex items-center justify-between">
                   <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                      product.stockQuantity === 0
                        ? 'bg-red-100 text-red-800'
                        : 'bg-green-100 text-green-800'
                    }`}>
                      <div className={`w-2 h-2 rounded-full mr-2 ${
                        product.stockQuantity === 0
                          ? 'bg-red-400'
                          : 'bg-green-400'
                      }`}></div>
                      {product.stockQuantity === 0 ? 'Out Of Stock' : 'In Stock'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* List View */
          <div className="space-y-4">
            {filteredProducts.map((product, index) => (
              <div
                key={product.productId}
                className="bg-white/70 backdrop-blur-sm rounded-2xl border border-white/20 p-6 hover:shadow-xl transition-all duration-300"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-center space-x-6">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{product.productName}</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Color:</span>
                        <span className="ml-2 font-medium">{product.color || "N/A"}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Category:</span>
                        <span className="ml-2 font-medium">{product.subCategoryName || "N/A"}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Size:</span>
                        <span className="ml-2 font-medium">{product.size || "N/A"}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Weave:</span>
                        <span className="ml-2 font-medium">{product.weave || "N/A"}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-600 mb-2">
                      ₹{product.price?.toLocaleString()}
                    </div>
                    <div className="flex gap-2">
                      <button
                       data-testid="eye-icon"
                        onClick={() => onView(product)} 
                        className="p-2 bg-blue-100 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all duration-200"
                      >
                        <Eye size={16} data-testid="eye-icon" />
                      </button>
                      {/* <button 
                        onClick={() => onEdit(product)} 
                        className="p-2 bg-green-100 text-green-600 rounded-xl hover:bg-green-600 hover:text-white transition-all duration-200"
                      >
                        <Edit3 size={16} />
                      </button> */}
                      <button 
                      data-testid="trash-icon"
                        onClick={() => deleteProduct(product.productId)} 
                        className="p-2 bg-red-100 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all duration-200"
                      >
                        <Trash2 size={16} data-testid="trash-icon" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {filteredProducts.length === 0 && !loading && (
          <div className="text-center py-16">
            <h3 className="text-2xl font-bold text-gray-900 mb-2">No products found</h3>
            <p className="text-gray-600 mb-6">Try adjusting your search or filter criteria</p>
            <button className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl hover:shadow-lg transition-all duration-200 flex items-center space-x-2 mx-auto">
              <Plus className="h-5 w-5" />
              <span>Add New Product</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductsView;