import React, { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import axiosInstance from "../../Services/axiosInstance";

const Income = () => {
  const [incomeList, setIncomeList] = useState([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [elements, setElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchIncomeData = async () => {
    try {
      let response;
      if (fromDate && toDate) {
        response = await axiosInstance.get(`/income/byDateRange?fromDate=${fromDate}&toDate=${toDate}&page=${page}&size=${size}`);
      } else {
        // Use provided API if no date range selected
        response = await axiosInstance.get(`/income/?page=${page}&size=${size}`);
      }
      if (response.status === 200) {
        // Provided API returns data in response.data.data
        setIncomeList(response.data.data || []);
        setElements(response.data.totalCount || (response.data.data ? response.data.data.length : 0));
      }
    } catch (error) {
      toast.error("Failed to fetch income data");
      setIncomeList([]);
      setElements(0);
    }
  };

  useEffect(() => {
    setTotalPages(Math.ceil(elements / size));
  }, [elements, size]);


  useEffect(() => {
    setPage(0);
    fetchIncomeData();
  }, [fromDate, toDate]);

  
  useEffect(() => {
    fetchIncomeData();
  }, [page, size]);

  const handlePrevPage = () => {
    if (page > 0) {
      setPage(page - 1);
    }
  };
  const handleNextPage = () => {
    if (page < totalPages - 1) {
      setPage(page + 1);
    }
  };

  return (
    <div className=" w-full">
      {/* Header and Filters */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-2 mb-4">
        {/* Heading on the left */}
        <h2 className="text-xl font-semibold mb-2 sm:mb-0">Income Information</h2>
        {/* Filters on the right, same width on sm and up */}
        <div className="flex flex-col sm:flex-row gap-2 items-end w-full sm:w-auto">
          <div className="w-full sm:w-40">
            <label className="text-sm text-gray-600 mb-1">From Date</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="border px-2 py-1 rounded w-full"
            />
          </div>
          <div className="w-full sm:w-40">
            <label className="text-sm text-gray-600 mb-1">To Date</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="border px-2 py-1 rounded w-full"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded shadow">
        <table className="w-full table-auto border text-left">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2">Order ID</th>
              <th className="px-4 py-2">Customer Name</th>
              <th className="px-4 py-2">Order Date</th>
              <th className="px-4 py-2">Order Value</th>
            </tr>
          </thead>
          <tbody>
            {incomeList.length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center py-4 text-gray-400">
                  No income records available, Please Select the date range.
                </td>
              </tr>
            ) : (
              incomeList.map((item, index) => (
                <tr key={index} className="border-t">
                  <td className="px-4 py-2 text-blue-600 font-medium cursor-pointer">
                    #{item.orderId}
                  </td>
                  <td className="px-4 py-2">{item.customerName}</td>
                  <td className="px-4 py-2">{item.orderDate}</td>
                  <td className="px-4 py-2">
                    ₹ {parseFloat(item.orderValue).toFixed(2)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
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
      </div>
    </div>
  );
};

export default Income;
