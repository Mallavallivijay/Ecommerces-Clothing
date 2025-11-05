import { useEffect, useState } from "react";
import { FaChevronRight, FaPlus } from "react-icons/fa";
import axiosInstance from "../Services/axiosInstance";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const years = Array.from({ length: 101 }, (_, i) => 2000 + i);
const months = Array.from({ length: 12 }, (_, i) => i + 1);
const days = Array.from({ length: 31 }, (_, i) => i + 1);

const OrderManagement = () => {
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("30");
  const [orders, setOrders] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchOrders = async (page = 0, size) => {
    let url = "";
    if (selectedDate) {
      // Format date as YYYY-MM-DD for API
      const dateObj = new Date(selectedDate);
      const formattedDate = `${dateObj.getFullYear()}-${(dateObj.getMonth() + 1).toString().padStart(2, '0')}-${dateObj.getDate().toString().padStart(2, '0')}`;
      url = `orderManagement/orders/by-date?date=${encodeURIComponent(formattedDate)}&page=${page}&size=${size}`;
    } else if (month) {
      url = `orderManagement/orders?lastNMonths=${month}&page=${page}&size=${size}`;
    } else if (year) {
      url = `orderManagement/orders?year=${year}&page=${page}&size=${size}`;
    } else if (day) {
      url = `orderManagement/orders?lastNDays=${day}&page=${page}&size=${size}`;
    } else {
      setOrders([]);
      setTotalCount(0);
      return;
    }
    try {
      const response = await axiosInstance.get(url);
      setOrders(response.data.data);
      setTotalCount(response.data.totalCount || 0);
    } catch (error) {
      setOrders([]);
      setTotalCount(0);
      toast.error(error.response?.data?.message || "Failed to fetch orders");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders(currentPage, pageSize);
  }, [year, month, day, selectedDate, currentPage, pageSize]);

  // useEffect(() => {
  //   setCurrentPage(0);
  // }, [year, month, day]);

  const handleYearChange = (e) => {
    setYear(e.target.value);
    setMonth("");
    setDay("");
    setSelectedDate("");
  };
  const handleMonthChange = (e) => {
    setMonth(e.target.value);
    setYear("");
    setDay("");
    setSelectedDate("");
  };
  const handleDayChange = (e) => {
    setDay(e.target.value);
    setYear("");
    setMonth("");
    setSelectedDate("");
  };
  const handleDateChange = (e) => {
    setSelectedDate(e.target.value);
    setYear("");
    setMonth("");
    setDay("");
  };

  const totalPages = Math.ceil(totalCount / pageSize);

  const handlePageChange = (page) => {
    if (page < 0 || page >= totalPages) return;
    setCurrentPage(page);
    fetchOrders(page, pageSize);
  };

  const handleRefund = async (orderItemId) => {
  try {
    const res = await axiosInstance.patch(`/delivery/refundStatus/${orderItemId}`);
    toast.success(res.data.message || "Refund processed");

    // Update order state locally
    setOrders((prev) =>
      prev.map((o) =>
        o.orderItemId === orderItemId ? { ...o, refundStatus: "REFUNDED" } : o
      )
    );
  } catch (error) {
    toast.error(error.response?.data?.message || "Failed to process refund");
  }
};

  return (
    <div className="p-6 bg-white text-sm text-gray-700 mt-14">
      {/* Breadcrumb */}
  
    <h1 className="font-semibold text-2xl mb-2">Order Management</h1>
    <div className="text-gray-400 text-sm mb-6">
        <button className="text-[#6c63ff] font-medium hover:underline" 
        onClick={() => navigate("/admin/dashboard")}>
          Dashboard
        </button>
        <span className="mx-1">{'>'}</span>
        <span>Order Management</span>
      </div>

      {/* Filters */}
  <div className="flex flex-col sm:flex-row items-start sm:items-center mb-6">
  <div className="flex gap-3 items-center flex-1 w-full">
        <select
          value={year}
          onChange={handleYearChange}
          className="border px-2 py-1 rounded text-sm"
        >
          <option value="">Year</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
        <select
          value={month}
          onChange={handleMonthChange}
          className="border px-3 py-1 rounded text-sm"
        >
          <option value=""> Months</option>
          {months.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        <select
          value={day}
          onChange={handleDayChange}
          className="border px-3 py-1 rounded text-sm"
        >
          <option value=""> Days</option>
          {days.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>
      <input
          type="date"
          value={selectedDate}
          onChange={handleDateChange}
          className="px-4 py-2 rounded-lg border border-gray-200 bg-white font-medium text-base mt-3 sm:mt-0 sm:ml-2 self-start sm:self-auto"
        />
        </div>

      {/* Table */}
      <div className="border rounded-lg overflow-auto shadow-sm">
        <table className="min-w-full text-left">
          <thead className="bg-gray-50 text-gray-500 border-b">
            <tr>
              <th className="px-4 py-2">Order ID</th>
              <th className="px-4 py-2">Product Title</th>
              <th className="px-4 py-2">Order Date</th>
              <th className="px-4 py-2">Customer Name</th>
              <th className="px-4 py-2">Shipping Address</th>
              <th className="px-4 py-2">Order Quantity</th>
              <th className="px-4 py-2">Order Value</th>
              <th className="px-4 py-2">Mode of Payment</th>
              <th className="px-4 py-2">Delivery ID</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Refund Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={10} className="text-center py-8 text-gray-400">
                  Loading...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={10} className="text-center py-8 text-gray-400">
                  No orders found
                </td>
              </tr>
            ) : (
              orders.map((order, index) => (
                <tr key={index} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 text-indigo-600 font-medium">
                    {order.orderItemId || "-"}
                  </td>
                  <td className="px-4 py-3 flex items-center gap-2">
                    <img
                      src={order.imgUrl || "-"}
                      alt="image"
                      className="w-8 h-8 rounded-md"
                    />
                    {order.productName || "-"}
                  </td>
                  <td className="px-4 py-3">{order.orderDate || "-"}</td>
                  <td className="px-4 py-3">{order.customerName || "-"}</td>
                  <td className="px-4 py-3">
                    <div>{order.shippingAddress || "-"}</div>
                    {/* <div className="text-xs text-gray-400">
                      {order.shippingAddress?.email}
                    </div> */}
                  </td>
                  <td className="px-4 py-3">{order.quantity || "-"}</td>
                  <td className="px-4 py-3">{order.priceAtOrder || "-"}</td>
                  <td className="px-4 py-3">{order.paymentMethod || "-"}</td>
                  <td className="px-4 py-3">{order.trackingNumber || "-"}</td>

                  <td className="px-6 py-6">
  {order.orderStatus === "CANCELLED" ? (
    <span className="bg-red-200 text-red-800 px-6 py-1 rounded text-sm font-medium whitespace-nowrap">
      User Cancelled
    </span>
  ) : order.orderStatus === "REJECTED" ? (
    <span className="bg-orange-200 text-orange-800 px-3 py-1 rounded text-sm font-medium">
      Rejected
    </span>
  ) : order.orderStatus === "ACCEPTED" ? (
    <span className="bg-green-200 text-green-800 px-3 py-1 rounded text-sm font-medium">
      Accepted
    </span>
  ) : (
    <span className="bg-gray-200 text-gray-800 px-3 py-1 rounded text-sm font-medium">
      {order.orderStatus}
    </span>
  )}
</td>

                  <td className="py-6 px-6 border-b border-gray-100">
  {order.refundStatus === "REFUNDED" ? (
    <span className="bg-green-200 text-green-800 px-3 py-1 rounded text-sm font-medium">
      Refunded
    </span>
  ) : (
    <button
      disabled={
        !(
          order.paymentMethod === "NET_BANKING" &&
          (order.orderStatus === "CANCELLED" || order.orderStatus === "REJECTED")
        )
      }
      className={`px-3 py-1 rounded text-sm font-medium whitespace-nowrap transition-colors
        ${
          order.paymentMethod === "NET_BANKING" &&
          (order.orderStatus === "CANCELLED" || order.orderStatus === "REJECTED")
            ? "bg-blue-600 text-white hover:bg-blue-700"
            : "bg-gray-300 text-gray-500 cursor-not-allowed"
        }
      `}
      onClick={() => handleRefund(order.orderItemId)}
    >
      Send Refund
    </button>
  )}
</td>

                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {orders.length > 0 && (
        <div className="flex justify-center items-center mt-4 space-x-2">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 0}
            className={`
        px-3 py-1 border rounded text-sm
        ${
          currentPage === 0
            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
            : "bg-blue-600 text-white hover:bg-blue-700"
        }
      `}
          >
            Prev
          </button>

          <button className="px-2 py-1 mx-1 border rounded text-xs md:px-3 md:py-1 md:text-sm">
            {currentPage + 1}
          </button>

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage + 1 === totalPages}
            className={`
        px-3 py-1 border rounded text-sm
        ${
          currentPage + 1 === totalCount
            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
            : "bg-blue-600 text-white hover:bg-blue-700"
        }
      `}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};
export default OrderManagement;
