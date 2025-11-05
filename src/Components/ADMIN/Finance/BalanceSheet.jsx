import React, { useEffect, useState } from 'react';
import axiosInstance from '../../Services/axiosInstance';

const BalanceSheet = () => {
  const [balanceData, setBalanceData] = useState([]);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [elements , setElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);


  const fetchBalanceSheet = async () => {
    try {
      const response = await axiosInstance.get(`/balanceSheet/getByDates?page=${page}&size=${size}&fromDate=${fromDate}&toDate=${toDate}`);
      if (response.status === 200) {
        setBalanceData(response.data.data);
        setElements(response.data.totalCount);
        }
      } catch (error) {
      console.error('Error fetching balance sheet data:', error);
      setBalanceData([]);
      setElements(0);
    }
  };

  useEffect(() => {
    fetchBalanceSheet();
  }, [fromDate, toDate , page, size]);

  useEffect(() => {
    setTotalPages(Math.ceil(elements / size));
  }, [elements, size]);

  const handlePrevPage = () => {
    if (page > 0){
      setPage(page - 1);  
      }  
  };

  const handleNextPage = () => {
    if (page < totalPages - 1){
    setPage(page + 1);
    }
  };

  return (
    <div className=" w-full ">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-2 mb-4">
        {/* Heading on the left */}
        <h2 className="text-xl font-semibold">Balance Sheet</h2>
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

      <div className="overflow-x-auto rounded shadow bg-white">
        <table className="w-full table-auto text-left border-collapse">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2">Total Income</th>
              <th className="px-4 py-2">Total Expenses</th>
              <th className="px-4 py-2">Date</th>
              <th className="px-4 py-2">Profit / Loss</th>
            </tr>
          </thead>
          <tbody>
            {balanceData.length === 0 ? (
              <tr>
                <td colSpan="3" className="text-center py-4 text-gray-400">
                  No data available.
                </td>
              </tr>
            ) : (
              balanceData.map((item, index) => {
                const profitLoss = item.netIncome || 0;
                return (
                  <tr key={index} className="border-t">
                    <td className="px-4 py-2 text-blue-600 font-medium">
                      ₹ {item.totalIncome || 0}
                    </td>
                    <td className="px-4 py-2">
                      ₹ {item.totalExpense || 0}
                    </td>
                    <td className="px-4 py-2">
                       {item.date || 0}
                    </td>
                    <td className="px-4 py-2">
                      <span
                        className={`px-3 py-1 rounded-md text-sm font-medium `}
                      >
                        <span className={`font-bold ${profitLoss < 0 ? 'text-red-600' : 'text-green-600'}`}>
                          {profitLoss > 0 && "+"}{profitLoss}
                        </span>
                      </span>
                    </td>
                  </tr>
                );
              })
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

export default BalanceSheet;
