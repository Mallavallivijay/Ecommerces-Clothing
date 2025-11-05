import { useEffect, useState , useCallback} from "react";
import axiosInstance from "../Services/axiosInstance";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  const fetchCustomers = async (pageNum = page, pageSize = size) => {
    try {
      const response = await axiosInstance.get(
        `userProfile/registered-users?page=${pageNum}&size=${pageSize}`
      );
      if (response.status === 200) {
        setCustomers(response.data.data || []);
        setTotalElements(response.data.totalCount || 0);
        setTotalPages(Math.ceil((response.data.totalCount || 0) / pageSize));
      }
    } catch (error) {
      toast.error("Failed to Fetch Customers");
      setCustomers([]);
      setTotalElements(0);
      setTotalPages(1);
    }
  };

  useEffect(() => {
    fetchCustomers(page, size);
    // eslint-disable-next-line
  }, [page, size]);

  const searchCustomers = async (keyword) => {
    try {
      const response = await axiosInstance.get(
        `/search/customers?keyword=${encodeURIComponent(keyword)}`
      );
      if (response.status === 200) {
        setCustomers(response.data || []);
        setTotalElements(response.data.length || 0);
        setTotalPages(1);
      }
    } catch (error) {
      toast.error("Search failed");
      setCustomers([]);
    }
  };

  // Debounce search
  const debounceSearch = useCallback(() => {
    let timer;
    return (keyword) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (keyword.trim()) {
          searchCustomers(keyword);
        } else {
          fetchCustomers(0, size);
          setPage(0);
        }
      }, 400);
    };
  }, [])();

  useEffect(() => {
    if (!searchTerm) {
      fetchCustomers(page, size);
    }
    // eslint-disable-next-line
  }, [page, size]);


  const handlePrevPage = () => {
    if (page > 0) setPage(page - 1);
  };
  const handleNextPage = () => {
    if (page < totalPages - 1) setPage(page + 1);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 mt-14">
      {/* Topbar */}
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-semibold text-gray-800">Customer</h1>
      </div>

      {/* Breadcrumb */}
    <div className="text-gray-400 text-sm mb-6">
        <button className="text-[#6c63ff] font-medium hover:underline" 
        onClick={() => navigate("/admin/dashboard")}>
          Dashboard
        </button>
        <span className="mx-1">{'>'}</span>
        <span>Customers List</span>
      </div>
      {/* Search */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search Customer..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            debounceSearch(e.target.value);
          }}
          className="border border-gray-300 rounded-md px-4 py-2 w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white shadow rounded-lg">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-6 py-3 text-sm font-semibold text-gray-600">
                Customer ID
              </th>
              <th className="px-6 py-3 text-sm font-semibold text-gray-600">
                Customer Name
              </th>
              <th className="px-6 py-3 text-sm font-semibold text-gray-600">
                Phone Number
              </th>
              <th className="px-6 py-3 text-sm font-semibold text-gray-600">
                Email ID
              </th>
              <th className="px-6 py-3 text-sm font-semibold text-gray-600">
                Address
              </th>
            </tr>
          </thead>
          <tbody>
            {customers && customers.length > 0 ? (
              customers.map((customer) => (
                <tr key={customer.customerId} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {customer.customerId}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {customer.customerName}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {customer.phoneNumber}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {customer.email}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {customer.address}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center px-6 py-4 text-gray-500">
                  No Customers Found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {searchTerm.trim() === "" && (
      <div className="flex justify-center items-center p-4 border-t gap-2">
        <button
          onClick={handlePrevPage}
          disabled={page === 0}
          className={`px-3 py-1 rounded-md shadow text-sm transition-colors duration-200
            ${page === 0
              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
            : "bg-blue-600 text-white hover:bg-blue-700"}
          `}
        >
          Prev
        </button>
        <span className="mx-2 text-base font-semibold text-gray-700">
          Page {page + 1} of {totalPages || 1}
        </span>
        <button
          onClick={handleNextPage}
          disabled={page >= totalPages - 1}
          className={`px-3 py-1 rounded-md shadow text-sm transition-colors duration-200
            ${page >= totalPages - 1
              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
            : "bg-blue-600 text-white hover:bg-blue-700"}
          `}
        >
          Next
        </button>
      </div>
      )}
    </div>
  );
};

export default Customers;
