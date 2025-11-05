import { FaDollarSign, FaShoppingCart, FaWallet } from "react-icons/fa";
import { FiPlus, FiFilter } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../Services/axiosInstance";
import React, { useEffect, useState, useRef } from "react";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [values, setValues] = useState({});
  const [urlValue, setUrlValue] = useState("24hrs");
  const [showFilter, setShowFilter] = useState(false);
  const [filterOptions, setFilterOptions] = useState([]);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [filterMode, setFilterMode] = useState(false);
  const [productId, setProductId] = useState("");
  const filterRef = useRef(null);
  // Close filter popup when clicking outside
  useEffect(() => {
    if (!showFilter) return;
    function handleClickOutside(event) {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setShowFilter(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showFilter]);
  

  const fetchData = async () => {
    try {
      const response = await axiosInstance.get(
        `/inventory/summary?range=${urlValue}&page=${page}&size=${size}`
      );
      if (response.status === 200) {
        setData(response.data.data.data);
        setValues(response.data.data);
        setTotalElements(response.data.data.totalCount);        
      }
      return response.data;
    } catch (error) {
      console.error("Error fetching data:", error);
      return [];
    }
  };

  const fetchFilterOptions = async () => {
    try {
      const response = await axiosInstance.get("/subCategory/get");
      if (response.status === 200) {
        setFilterOptions(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching filter options:", error);
    }
  };

  const handleFilterChange = async (id) => {
    try {
      const response = await axiosInstance.get(`/inventory/summaryWithFilter?range=${urlValue}&subCategoryId=${id || productId}&page=${page}&size=${size}`);
      if (response.status === 200) {
        setData(response.data.data.data);
        setValues(response.data.data);
        setTotalElements(response.data.data.totalCount);
      }
    } catch (error) {
      console.error("Error fetching filtered data:", error);  
    }
  };


  useEffect(() => {
    fetchFilterOptions();
if (filterMode) {
    handleFilterChange();
    }
    else {
    fetchData();
    }
  }, [urlValue, page, size, filterMode]);

  useEffect(() => {
    setTotalPages(Math.ceil(totalElements / size));
  }, [totalElements, size]);

  const handlePreviousPage = () => {
    if (page > 0) {
      setPage(page - 1);
    }
  };

  const handleNextPage = () => {
    if (page < totalPages - 1){
    setPage(page + 1);
    }
  };


  return (
    <div className="p-6 bg-gray-50 min-h-screen mt-14">
      

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex items-center mb-2">
            <div className="bg-green-200 h-10 w-10 rounded-full flex items-center justify-center mr-3">
              <FaDollarSign className="text-green-600 w-5 h-5" />
            </div>
            <p className="text-sm text-gray-500">Total Income</p>
          </div>
          <p className="text-2xl  text-green-600 font-semibold">
            {values.totalIncome}
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex items-center mb-2">
            <div className="bg-blue-200 h-10 w-10 rounded-full flex items-center justify-center mr-3">
              <FaShoppingCart className="text-blue-700 w-5 h-5" />
            </div>
            <p className="text-sm text-gray-500">Total Sales</p>
          </div>
          <p className="text-2xl font-semibold">{values.totalSales}</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex items-center mb-2">
            <div className="bg-orange-200 h-10 w-10 rounded-full flex items-center justify-center mr-3">
              <FaShoppingCart className="text-orange-600 w-5 h-5" />
            </div>
            <p className="text-sm text-gray-500">Products in Stock</p>
          </div>
          <p className="text-2xl font-semibold ">{values.balance}</p>
        </div>
      </div>

      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-2">
          <button
            onClick={() => setUrlValue("all")}
            className={`px-4 py-2 bg-indigo-100 text-indigo-600 rounded-lg text-sm ${
              urlValue === "all" ? "bg-indigo-600 text-white" : ""
            }`}
          >
            All Time
          </button>
          <button
            onClick={() => setUrlValue("24hrs")}
            className={`px-4 py-2 bg-indigo-100 text-indigo-600 rounded-lg text-sm ${
              urlValue === "24hrs" ? "bg-indigo-600 text-white" : ""
            }`}
          >
            24 Hours
          </button>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm"
          onClick={() => navigate("/admin/addproduct")}
        >
          <FiPlus className="text-lg" /> Add Product
        </button>
      </div>

    

      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-md font-semibold">
            Inventory ( Stock Availability )
          </h2>
          <div className="flex items-center gap-2">
              <div className="relative inline-block" ref={filterRef}>
                <button
                  className="px-3 py-1 bg-blue-500 text-white rounded shadow hover:bg-blue-600"
                  onClick={() => setShowFilter((prev) => !prev)}
                >
                  Filter
                </button>
                {showFilter && (
                  <div className="absolute mt-2 right-0 bg-white border rounded shadow-lg z-10 min-w-[150px]">
                    <ul className="py-2">
                      <li onClick={() => { fetchData(); setShowFilter(false); setFilterMode(false) }}  className="px-4 py-2 hover:bg-blue-100 cursor-pointer">All</li>
                      {filterOptions.map((option, index) => (
                         <li key={index} onClick={() => {setProductId(option.id); handleFilterChange(option.id); setShowFilter(false); setFilterMode(true); }} className="px-4 py-2 hover:bg-blue-100 cursor-pointer">
                        { option.name }
                      </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left">
            <thead className=" text-gray-500 border-b">
              <tr>
                <th className="px-2 py-2">Category</th>
                <th className="px-2 py-2">Product Title</th>
                <th className="px-2 py-2">Total Quantity</th>
                <th className="px-2 py-2">No. of Quantity Ordered</th>
                <th className="px-2 py-2">Current Available</th>
              </tr>
            </thead>
            <tbody className="text-gray-700">
              {data.map((item, index) => (
                <tr key={index} className="border-t">
                  <td className="px-2 py-2">{item.categoryName}</td>
                  <td className="px-2 py-2 text-indigo-600">{item.productTitle}</td>
                  <td className="px-2 py-2">{item.totalQuantity}</td>
                  <td className="px-2 py-2">{item.quantityOrdered}</td>
                  <td className="px-2 py-2">{item.currentAvailable}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end mt-4 gap-2">
          <button
            onClick={handlePreviousPage}
            className={`px-3 py-1 rounded-md shadow text-sm font-semibold transition-colors duration-200
              ${page === 0
                ? 'bg-blue-200 text-blue-400 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700 cursor-pointer'}
            `}
            disabled={page === 0}
            aria-label="Previous Page"
          >
            Prev
          </button>
          <span className="flex items-center justify-center min-w-8 h-8 rounded bg-blue-100 text-blue-700 font-semibold text-sm shadow px-2">
            Page {page + 1} of {totalPages || 1}
          </span>
          <button
            onClick={handleNextPage}
            className={`px-3 py-1 rounded-md shadow text-sm font-semibold transition-colors duration-200
              ${page === totalPages - 1
                ? 'bg-blue-200 text-blue-400 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700 cursor-pointer'}
            `}
            disabled={page === totalPages - 1}
            aria-label="Next Page"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;