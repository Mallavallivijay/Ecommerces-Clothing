import { useState, useEffect } from "react";
import { useNavigate ,useLocation,useParams } from "react-router-dom";
import { FaArrowLeft, FaEdit, FaTrash } from "react-icons/fa";

// import { v4 as uuidv4 } from "uuid";
import Select from "react-select";
import axiosInstance from "../../Services/axiosInstance";

import toast from "react-hot-toast";


const sizeOptions = [
  { value: "NA", label: "NA" },
  { value: "XXS", label: "XXS" },
  { value: "XS", label: "XS" },
  { value: "S", label: "S" },
  { value: "M", label: "M" },
  { value: "L", label: "L" },
  { value: "XL", label: "XL" },
  { value: "XXL", label: "XXL" },
  { value: "3XL", label: "3XL" },
  { value: "4XL", label: "4XL" },
];

const AddProduct = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { productId } = useParams(); // Get productId from URL params if needed
const [isCategoryDisabled, setIsCategoryDisabled] = useState(false);

const viewMode = location.pathname === `/admin/addproduct/${productId}/view`;
const editMode = location.pathname === `/admin/addproduct/${productId}/edit`;
const createMode = !viewMode && !editMode;




   useEffect(() => {
    if (location.state) {
      setFormData((prev) => ({
        ...prev,
        title: location.state.productName || "",
        description: location.state.productDescription || "",
        category: location.state.subCategoryId || "",
      }));
      setIsCategoryDisabled(false); // Disable category selection if state is provided
    }
  }, [location.state]);
  // console.log(location.state.subCategoryId);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    status: true,
    stock: "Available",
  });

  const [variation, setVariation] = useState({
    color: "",
    sizes: [],
    quantity: "",
    clothType: "",
    basePrice: "",
    delivery: "",
    images: [],
  });

  const [productData, setProductData] = useState({});
  const [productCategory, setProductCategory] = useState([]);
  
  
  const fetchProductCategory = async () => {
    try {
      const response = await axiosInstance.get(`subCategory/get`);
      setProductCategory(response.data.data);
      toast.success("Product categories fetched successfully");
    } catch (error) {
      const errorMessge = error.response.data?.message;
      toast.error(errorMessge);
    }
  };

  const fetchProductById = async () => {
    try {
      const respone =  await axiosInstance.get(`product/get/${productId}`)
      setProductData(respone.data.data);
      console.log(respone.data);
    } catch (error) {
      const errorMessge = error.response.data?.message;
      toast.error(errorMessge);
      
    }
  }
  useEffect(() => {
    fetchProductCategory();
  }, []);

  useEffect(() => {
    if (!createMode) {
      fetchProductById();
    }
  }, []);


  const handleMainChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleVariationChange = (e) =>
    setVariation({ ...variation, [e.target.name]: e.target.value });

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (variation.images.length + files.length > 5) return;
    
    // Create object URLs for preview and store file info
    const newImages = files.map(file => ({
      file: file,
      preview: URL.createObjectURL(file),
      name: file.name
    }));
    
    setVariation((prev) => ({
      ...prev,
      images: [...prev.images, ...newImages],
    }));
  };

  const handleImageDelete = (index) => {
    // Revoke object URL to prevent memory leaks
    const imageToRemove = variation.images[index];
    if (imageToRemove && imageToRemove.preview) {
      URL.revokeObjectURL(imageToRemove.preview);
    }
    
    setVariation((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  // Removed all unused functions: handleVariationCreate, handleEdit, handleDelete

const handleSubmit = async (e) => {
  e.preventDefault();

  // Validate required fields
  if (!formData.title || !formData.category) {
    toast.error("Product title and category are required");
    return;
  }

  // Validate variation fields
  if (!variation.basePrice || !variation.color) {
    toast.error("Color and Price are required");
    return;
  }

  const selectedCategory = productCategory.find(
    (cat) => cat.id === formData.category
  );

  const productData = {
    name: formData.title,
    description: formData.description,
    price: Number(variation.basePrice),
    stockQuantity: Number(variation.quantity) || 0,
    subCategoryId: selectedCategory?.id || "",
    material: variation.clothType || "",
    weave: variation.weave || "",
    color: variation.color,
    size: Array.isArray(variation.sizes) ? variation.sizes.join(",") : "",
    estimatedDelivery: variation.delivery || "",
    status: formData.status,
  };

  // Prepare FormData
  const form = new FormData();
  form.append(
    "request",
    new Blob([JSON.stringify(productData)], { type: "application/json" })
  );
  console.log(productData);
  
  // Attach images from the variation
  if (variation.images && variation.images.length > 0) {
    variation.images.forEach((imgObj) => {
      form.append("images", imgObj.file); // Use the actual File object
    });
  }

  try {
    const response = await axiosInstance.post(`product/`, form);
    if (response.status === 201) {
      toast.success("Product added successfully");
      navigate("/admin/Product-list");
    }
  } catch (error) {
    const errorMessge = error.response?.data?.message || "Failed to add product";
    toast.error(errorMessge);
  }
};
  
  return (
    <div className="p-4 sm:p-6 mt-14">
      <div className="flex items-center mb-4">
        <button
          onClick={() => navigate("/admin/Product-list")}
          className="flex items-center text-black hover:text-blue-800 mr-4"
        >
          <FaArrowLeft className="mr-2" />
        </button>
        <h1 className="text-2xl font-semibold">Add Product</h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-3 gap-4"
      >
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white p-4 rounded shadow">
            <h2 className="font-semibold mb-4 text-2xl">General Information</h2>
            <label htmlFor="title" className="block font-medium mb-1">
              Product Title
            </label>
            <input
              id="title"
              type="text"
              name="title"
              placeholder="Product Title"
              title="Product Title"
              value={formData.title || productData.name}
              onChange={handleMainChange}
              className="w-full border p-2 rounded mb-2"
            />
            <label htmlFor="description" className="block font-medium mb-1">
              Product Description
            </label>
            <textarea
              id="description"
              name="description"
              placeholder="Product Description"
              title="Product Description"
              value={formData.description || productData.description}
              onChange={handleMainChange}
              className="w-full border p-2 rounded"
              rows="4"
            />
          </div>

          <div className="bg-white p-4 rounded shadow">
            <h2 className="font-semibold mb-2 text-2xl">Variation</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="color" className="block font-medium mb-1">
                  Product Colour
                </label>
                <input
                  id="color"
                  type="text"
                  name="color"
                  placeholder="Product Colour"
                  title="Product Colour"
                  value={variation.color || productData.color}
                  onChange={handleVariationChange}
                  className="border p-2 rounded w-full "
                />
              </div>
              <div>
                <label htmlFor="sizes" className="block font-medium mb-1">
                  Available Size
                </label>
                <select
                  id="sizes"
                  name="sizes"
                  className="w-full border p-2 rounded"
                  value={variation.sizes[0] || ""}
                  onChange={e =>
                    setVariation({
                      ...variation,
                      sizes: [e.target.value]
                    })
                  }
                >
                  <option value="" >Select size</option>
                  {sizeOptions.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="quantity" className="block font-medium mb-1 ">
                  Available Quantity
                </label>
                <input
                  id="quantity"
                  type="number"
                  name="quantity"
                  placeholder="Available Quantity"
                  title="Available Quantity"
                  value={variation.quantity || productData.stockQuantity}
                  onChange={handleVariationChange}
                  className="border p-2 rounded w-full"
                />
              </div>
              <div>
                <label htmlFor="clothType" className="block font-medium mb-1">
                  Type of Cloth
                </label>
                <input
                  id="clothType"
                  type="text"
                  name="clothType"
                  placeholder="Type of Cloth"
                  title="Type of Cloth"
                  value={variation.clothType || productData.material}
                  onChange={handleVariationChange}
                  className="border p-2 rounded w-full"
                />
              </div>
              <div>
                <label htmlFor="basePrice" className="block font-medium mb-1">
                  Base Price per Unit
                </label>
                <input
                  id="basePrice"
                  type="text"
                  name="basePrice"
                  placeholder="₹ Base Price per Unit"
                  title="Base Price per Unit"
                  value={variation.basePrice || productData.price}
                  onChange={handleVariationChange}
                  className="border p-2 rounded w-full"
                />
              </div>
              <div>
                <label htmlFor="delivery" className="block font-medium mb-1 ">
                  Estimated Delivery
                </label>
                <input
                  id="delivery"
                  type="text"
                  name="delivery"
                  placeholder="Estimated Delivery"
                  title="Estimated Delivery"
                  value={variation.delivery || productData.estimatedDelivery}
                  onChange={handleVariationChange}
                  className="border p-2 rounded w-full"
                />
              </div>
            </div>

            {/* Image Upload */}
            <div className="mt-4 border-2 border-dashed p-4 rounded text-center">
              <input
                type="file"
                accept="image/*"
                multiple
                title="Upload Images"
                onChange={handleImageUpload}
              />
              <p className="text-blue-500 mt-2">Add up to 5 images</p>
              <div className="flex flex-wrap gap-4 mt-4">
                {variation.images.map((img, idx) => (
                  <div key={idx} className="relative w-20 h-20 group">
                    <img
                      src={img.preview}
                      alt={img.name}
                      className="w-full h-full object-cover rounded"
                    />
                    <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 truncate">
                      {img.name}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleImageDelete(idx)}
                      className="absolute top-1 right-1 bg-red-500 text-white text-xs rounded px-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      X
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Removed Create button and Variation List */}
            {/* The variation data will be saved directly when clicking "Save Product" */}
          </div>
        </div>

        <div className="space-y-4">
            {!location.state?.subCategoryId &&(          
          <div className="bg-white p-4 rounded shadow">
            <h2 className="font-semibold mb-2">Category</h2>
            <select
              name="category"
              value={formData.category}
              onChange={handleMainChange}
              title="Category"
              className="w-full border p-2 rounded"
               disabled={isCategoryDisabled}
            >
              <option value="">Select a category</option>

              {productCategory.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
              )}

          <div className="bg-white p-4 rounded shadow">
            <h2 className="font-semibold mb-2">Status</h2>
            <select
              name="status"
              value={formData.status}
              onChange={handleMainChange}
              title="Status"
              className="w-full border p-2 rounded"
            >
              <option value="true">Publish</option>
              <option value="false">Draft</option>
            </select>
          </div>

         
        </div>

        {/* Save Product Button at the bottom right */}
        <div className="col-span-1 lg:col-span-3 flex justify-end mt-8">
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-8 rounded text-lg shadow"
          >
            Save Product
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddProduct;
