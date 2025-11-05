import { useState, useEffect } from "react";
import axiosInstance from "../../Services/axiosInstance";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Edit3, Trash2, Eye, ChevronUp, ChevronDown, Save, X } from "lucide-react";

import BackButton from './../../BackButton';

function ProductsView() {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProduct, setEditedProduct] = useState({});
  const [newImages, setNewImages] = useState([]);
  const [removedImages, setRemovedImages] = useState([]);
  const location = useLocation();
  const navigate = useNavigate();
  const { productId } = useParams();
  const productName = location.state?.productName || "";

  const sizes = ["N/A","XS", "S", "M", "L", "XL", "XXL", "XXXL"];

  const productShowcase = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get(`product/get/${productId}`);
      setProduct(response.data.data);
      setEditedProduct(response.data.data);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch product';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = async () => {
    try {
      await axiosInstance.delete(`product/${productId}`);
      toast.success('Product deleted successfully');
      navigate('/admin/products');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to delete product';
      toast.error(errorMessage);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditedProduct(product);
    setNewImages([]);
    setRemovedImages([]);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    // Prevent negative values for numeric fields
    if ((name === 'price' || name === 'stockQuantity') && Number(value) < 0) {
      toast.error(`${name === 'price' ? 'Price' : 'Stock Quantity'} cannot be negative`);
      return;
    }

    setEditedProduct(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setEditedProduct(prev => ({
      ...prev,
      [name]: checked
    }));
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    const newImageObjects = files.map(file => ({
      imageUrl: URL.createObjectURL(file),
      cloudStorageId: null, // Mark as new image
      file: file // Store the file for upload
    }));

    setEditedProduct(prev => ({
      ...prev,
      imgUrls: [...(prev.imgUrls || []), ...newImageObjects]
    }));

    setNewImages(prev => [...prev, ...files]);
  };



const handleSubmit = async (event) => {
  event.preventDefault();

  try {
    // Prepare the request data with values from editedProduct state
    const requestData = {
      id: productId,
      name: editedProduct.name,
      description: editedProduct.description || "",
      price: Number(editedProduct.price) || 0,
      stockQuantity: Number(editedProduct.stockQuantity) || 0,
      subCategoryId: editedProduct.subCategoryId,
      material: editedProduct.material || "",
      weave: editedProduct.weave || "",
      color: editedProduct.color || "",
      size: editedProduct.size || "",
      status: editedProduct.status === undefined ? true : editedProduct.status,
      estimatedDelivery: editedProduct.estimatedDelivery || "",
    };

    const formData = new FormData();
    formData.append(
      "request",
      new Blob([JSON.stringify(requestData)], { type: "application/json" })
    );

    // Append new images if they exist
    if (newImages.length > 0) {
      newImages.forEach(file => {
        formData.append("images", file);
      });
    } else {
      // If no new images, still send an empty images array
      formData.append("images", null);
    }

    const response = await axiosInstance.patch(
      'product/update',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      }
    );

    if (response.status === 200 || response.status === 201) {
      toast.success(response.data.message || 'Product updated successfully!');
      setIsEditing(false);
      setNewImages([]);
      setRemovedImages([]);
      productShowcase(); // Refresh the product data
    }
  } catch (error) {
    console.error('Error updating product:', error);
    const errorMessage = error?.response?.data?.message || 'Failed to update product. Please try again.';
    toast.error(errorMessage);
  }
};
  const nextImage = () => {
    if (product?.imgUrls?.length) {
      setCurrentImageIndex((prev) => 
        prev === product.imgUrls.length - 1 ? 0 : prev + 1
      );
    }
  };

  const prevImage = () => {
    if (product?.imgUrls?.length) {
      setCurrentImageIndex((prev) => 
        prev === 0 ? product.imgUrls.length - 1 : prev - 1
      );
    }
  };

  useEffect(() => {
    productShowcase();
  }, [productId]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500 text-lg">Product not found</div>
        <div className="text-gray-400 text-sm mt-2">The requested product could not be loaded</div>
      </div>
    );
  }
const hanldeRemoveImage = async(img) => {
  try {
    if (img.cloudStorageId) {
      // Existing image - delete from cloud storage
      const response = await axiosInstance.delete(`cloud/removeImage?cloudStorageId=${img.cloudStorageId}`);
      console.log(response);
    } else {
      // New image - just revoke the blob URL
      URL.revokeObjectURL(img.imageUrl);
      // Remove from newImages array
      setNewImages(prev => prev.filter(file => URL.createObjectURL(file) !== img.imageUrl));
    }

    // Remove image from UI
    setEditedProduct(prev => ({
      ...prev,
      imgUrls: prev.imgUrls.filter(i => i !== img)
    }));

    toast.success("Image removed successfully");
  } catch (error) {
    toast.error("Failed to remove image");
    console.log(error);
  }
};
  return (
    <>
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center mt-14">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex  items-center"><BackButton/>Product Details</h1>
          {productName && (
            <p className="text-gray-600 mt-1">Viewing product: {productName}</p>
          )}
        </div>
        <div className="flex gap-2">
          {!isEditing ? (
            <>
              
              <button 
                onClick={handleEdit} 
                className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors border border-green-600 ml-2"
                title="Edit Product"
              >
                {/* <Edit3 size={16} /> */}
                Edit
              </button>
              <button
                onClick={deleteProduct}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-red-600 ml-2"
                title="Delete Product"
              >
                <Trash2 size={16} data-testid="trash-icon" />
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={handleCancel} 
                className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors border  border-gray-600 "
                title="Cancel"
              >
                {/* <X size={16} /> */}
                Cancel
              </button>
              <button 
                onClick={handleSubmit} 
                className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors border border-green-600 ml-2 "
                title="Save Changes"
              >
                {/* <Save size={16} /> */}
                save
              </button>
            </>
          )}
        </div>
      </div>
      
      <div className="bg-gray-50 p-6 min-h-screen">
        <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="md:flex">
            {/* Images Section */}
            <div className="md:w-1/2 p-4 flex">
              {/* Thumbnail navigation */}
              <div className="flex flex-col items-center mr-2 space-y-2 overflow-y-auto max-h-[500px]">
                {editedProduct.imgUrls?.map((img, index) => (
                  <div key={index} className="relative">
                    <button
                      onClick={() => setCurrentImageIndex(index)}
                      className={`w-16 h-16 rounded-md overflow-hidden border-2 ${currentImageIndex === index ? 'border-blue-500' : 'border-transparent'}`}
                    >
                      <img 
                        src={img.imageUrl} 
                        alt={`Thumbnail ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                    {isEditing && (
                      <button
                        onClick={() => hanldeRemoveImage(img)}
                        className="absolute -top-2 -right-2 bg-yellow-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
                {isEditing && (
                  <label className="w-16 h-16 border-2 border-dashed border-gray-300 rounded-md flex items-center justify-center cursor-pointer">
                    <input 
                      type="file" 
                      multiple 
                      onChange={handleImageUpload} 
                      className="hidden" 
                      accept="image/*"
                    />
                    <span className="text-gray-400 text-2xl">+</span>
                  </label>
                )}
              </div>

              {/* Main image display */}
              <div className="flex-1 relative">
                {editedProduct.imgUrls?.length > 0 ? (
                  <>
                    <div className="relative h-full">
                      <img 
                        src={editedProduct.imgUrls[currentImageIndex]?.imageUrl} 
                        alt={`Product ${currentImageIndex + 1}`}
                        className="w-full h-auto max-h-[500px] object-contain rounded-lg"
                      />
                    </div>
                    {editedProduct.imgUrls.length > 1 && (
                      <div className="absolute inset-x-0 bottom-4 flex justify-center space-x-4">
                        <button 
                          onClick={prevImage}
                          className="p-2 bg-white rounded-full shadow-md hover:bg-gray-100"
                        >
                          <ChevronUp className="text-gray-700" />
                        </button>
                        <button 
                          onClick={nextImage}
                          className="p-2 bg-white rounded-full shadow-md hover:bg-gray-100"
                        >
                          <ChevronDown className="text-gray-700" />
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="bg-gray-100 h-64 flex items-center justify-center text-gray-400">
                    No images available
                  </div>
                )}
                {isEditing && newImages.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-sm font-medium mb-2">New images to upload:</h4>
                    <div className="flex flex-wrap gap-2">
                      {newImages.map((file, index) => (
                        <div key={index} className="relative">
                          <img 
                            src={URL.createObjectURL(file)} 
                            alt={`New image ${index + 1}`}
                            className="w-16 h-16 object-cover rounded"
                          />
                          <button 
                            onClick={() => {
                              const updatedNewImages = [...newImages];
                              updatedNewImages.splice(index, 1);
                              setNewImages(updatedNewImages);
                            }}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Details Section */}
            <div className="md:w-1/2 p-6">
              {isEditing ? (
                <div className="space-y-4">
                  <div className="mb-6">
                    <label className="block text-lg font-semibold mb-2">Name</label>
                    <input
                      type="text"
                      name="name"
                      value={editedProduct.name || ''}
                      onChange={handleInputChange}
                      className="w-full p-2 border rounded"
                    />
                  </div>

                  <div className="mb-6">
                    <label className="block text-lg font-semibold mb-2">Description</label>
                    <textarea
                      name="description"
                      value={editedProduct.description || ''}
                      onChange={handleInputChange}
                      className="w-full p-2 border rounded min-h-[100px]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Price</label>
                      <input
                        type="number"
                        name="price"
                        value={editedProduct.price || ''}
                        onChange={handleInputChange}
                        className="w-full p-2 border rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Stock Quantity</label>
                      <input
                        type="number"
                        name="stockQuantity"
                        value={editedProduct.stockQuantity || ''}
                        onChange={handleInputChange}
                        className="w-full p-2 border rounded"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Material</label>
                    <input
                      type="text"
                      name="material"
                      value={editedProduct.material || ''}
                      onChange={handleInputChange}
                      className="w-full p-2 border rounded"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Weave</label>
                    <input
                      type="text"
                      name="weave"
                      value={editedProduct.weave || ''}
                      onChange={handleInputChange}
                      className="w-full p-2 border rounded"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Color</label>
                    <input
                      type="text"
                      name="color"
                      value={editedProduct.color || ''}
                      onChange={handleInputChange}
                      className="w-full p-2 border rounded"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Size</label>
                    <select
                      name="size"
                      value={editedProduct.size || ''}
                      onChange={handleInputChange}
                      className="w-full p-2 border rounded"
                    >
                      <option value="">Select size</option>
                      {sizes.map(size => (
                        <option key={size} value={size}>{size}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Estimated Delivery</label>
                    <input
                      type="text"
                      name="estimatedDelivery"
                      value={editedProduct.estimatedDelivery || ''}
                      onChange={handleInputChange}
                      className="w-full p-2 border rounded"
                    />
                  </div>

                  <div className="flex items-center space-x-4">
                    <button
                      type="button"
                      onClick={() => {
                        setEditedProduct(prev => ({
                          ...prev,
                          status: !prev.status,
                        }));
                      }}
                      className={`w-16 px-4 py-1 rounded-full font-semibold transition-colors duration-300 ${
                        editedProduct.status
                          ? 'bg-green-500 text-white'
                          : 'bg-gray-300 text-gray-700'
                      }`}
                      aria-pressed={editedProduct.status}
                      aria-label="Toggle Active Status"
                    >
                      {editedProduct.status ? 'On' : 'Off'}
                    </button>
                    <span className="text-sm font-medium select-none">Active Product</span>
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">
                    {product.name}
                  </h2>
                  
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-2">Description</h3>
                    <p className="text-gray-700">{product.description || "No description available"}</p>
                  </div>

                  <div className="space-y-4 text-sm">
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-gray-500">Price:</span>
                      <span className="text-gray-700 font-medium">₹{product.price?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-gray-500">Stock Quantity:</span>
                      <span className="text-gray-700 font-medium">{product.stockQuantity}</span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-gray-500">SKU:</span>
                      <span className="text-gray-700 font-medium">{product.sku}</span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-gray-500">Category:</span>
                      <span className="text-gray-700 font-medium">{product.subCategoryName}</span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-gray-500">Material:</span>
                      <span className="text-gray-700 font-medium">{product.material || "N/A"}</span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-gray-500">Weave:</span>
                      <span className="text-gray-700 font-medium">{product.weave || "N/A"}</span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-gray-500">Color:</span>
                      <span className="text-gray-700 font-medium">{product.color || "N/A"}</span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-gray-500">Size:</span>
                      <span className="text-gray-700 font-medium">{product.size || "N/A"}</span>
                    </div>
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-gray-500">Status:</span>
                      <span className={`font-medium ${product.status ? 'text-green-600' : 'text-red-600'}`}>
                        {product.status ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    {product.estimatedDelivery && (
                      <div className="flex justify-between border-b pb-2">
                        <span className="text-gray-500">Estimated Delivery:</span>
                        <span className="text-gray-700 font-medium">
                          {/* {new Date(product.estimatedDelivery).toLocaleDateString()} */}
                          {product.estimatedDelivery}-Days
                        </span>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ProductsView;