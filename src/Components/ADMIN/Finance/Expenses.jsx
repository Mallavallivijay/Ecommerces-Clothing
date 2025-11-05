import { useState, useEffect } from 'react';
import axiosInstance from '../../Services/axiosInstance';
import { FaEdit, FaTrash } from "react-icons/fa";
import toast from 'react-hot-toast';

const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [formData, setFormData] = useState({ name: '', date: '', amount: '', description: '' });
  const [showForm, setShowForm] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [popup, setPopup] = useState({ show: false, message: '', type: '' });
  const size = 10; // Items per page

  useEffect(() => {
    const fetchExpenses = async () => {
    try {
      const endpoint = fromDate && toDate
        ? `/expense/getByDates?fromDate=${fromDate}&toDate=${toDate}&page=${page}&size=${size}`
        : `/expense/getAll?page=${page}&size=${size}`;


    const response = await axiosInstance.get(endpoint);
    let data = response.data?.expenses || response.data?.data || [];
    const totalItems = response.data?.totalCount || data.length || 0;

    // If backend is not paginating, slice manually
    if (data.length > size) {
      data = data.slice(page * size, (page + 1) * size);
    }

    setExpenses(data);
    setTotalPages(Math.ceil(totalItems / size) || 1);
    } catch (error) {
      console.error("Fetch failed", error);
      setPopup({ show: true, message: 'Error fetching expenses.', type: 'error' });
    }
  };

    fetchExpenses();
  }, [page, fromDate, toDate]);

  // Reset page to 0 when filters change
  useEffect(() => {
    setPage(0);
  }, [fromDate, toDate]);

  const handleSave = async () => {
    const payload = {
      expenseName: formData.name,
      description: formData.description,
      date: formData.date,
      amount: parseFloat(formData.amount),
    };

    const isDuplicate = expenses.some(
      (item) =>
        (item.expenseName || item.name) === payload.expenseName &&
        item.date === payload.date &&
        parseFloat(item.amount) === payload.amount &&
        item.description === payload.description
    );

    if (editingIndex === null && isDuplicate) {
      setPopup({ show: true, message: "This expense already exists.", type: "warning" });
      return;
    }

    try {
      if (editingIndex !== null && expenses[editingIndex]?.id) {
        await axiosInstance.patch(`/expense/${expenses[editingIndex].id}`, payload);
        toast.success("Expense updated successfully.");
      
        
      } else {
        await axiosInstance.post('/expense/', payload);
        setPopup({ show: true, message: "Expense added successfully.", type: "success" });
        toast.success("Expense added successfully.");
        
      }
      window.location.reload();
      

      setShowForm(false);
      setFormData({ name: '', date: '', amount: '', description: '' });
      setEditingIndex(null);
      setPage(0); // Reload from first page
    } catch (error) {
      setPopup({ show: true, message: 'Failed to save expense. Please try again.', type: 'error' });
    }
  };

  const handleEdit = (index) => {
    const item = expenses[index];
    setFormData({
      name: item.expenseName || item.name || '',
      date: item.date || '',
      amount: item.amount || '',
      description: item.description || '',
    });
    setEditingIndex(index);
    setShowForm(true);
  };

  const handleDelete = async (index) => {
    const item = expenses[index];
    if (!item.id) {
      setPopup({ show: true, message: "Expense ID not found.", type: "error" });
      return;
    }
    if (!window.confirm("Are you sure you want to delete this expense?")) return;

    try {
      await axiosInstance.delete(`/expense/delete/${item.id}`);
      toast.success("Expense deleted successfully.");
      setPage(0); // Refresh from first page after deletion
      window.location.reload();
    } catch (error) {
      setPopup({ show: true, message: 'Failed to delete expense. Please try again.', type: 'error' });
      toast.error("Failed to delete expense.");
      
    }
  };

  // Pagination handlers (add these above your return)
  const handlePrevPage = () => {
    if (page > 0) setPage(page - 1);
  };

  const handleNextPage = () => {
    if (page < totalPages - 1) setPage(page + 1);
  };

  const Popup = ({ message, type, onClose }) => (
    <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 px-4 py-2 rounded shadow-lg text-white
      ${type === 'success' ? 'bg-green-600' : type === 'warning' ? 'bg-yellow-600' : 'bg-red-600'}`}>
      <span>{message}</span>
      <button className="ml-4 font-bold" onClick={onClose}>X</button>
    </div>
  );

  return (
    <div className="w-full ">
      {popup.show && (
        <Popup
          message={popup.message}
          type={popup.type}
          onClose={() => setPopup({ ...popup, show: false })}
        />
      )}

      {/* Top Filters and Button */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-2 mb-4">
  {/* Heading on the left */}
  <h2 className="text-xl font-semibold text-gray-800 mb-2 sm:mb-0">Expenses</h2>
  <div className="flex flex-col sm:flex-row gap-2 items-end w-full sm:w-auto">
    <div className="w-full sm:w-40" >
      <label className="text-sm text-gray-600">From Date</label><br />
      <input
        type="date"
        value={fromDate}
        onChange={(e) => setFromDate(e.target.value)}
        className="border px-2 py-1 rounded w-full "
      />
    </div>
    <div className="w-full sm:w-40">
      <label className="text-sm text-gray-600">To Date</label><br />
      <input
        type="date"
        value={toDate}
        onChange={(e) => setToDate(e.target.value)}
        className="border px-2 py-1 rounded w-full "
      />
    </div>
    <button
      onClick={() => {
        setFormData({ name: '', date: '', amount: '', description: '' });
        setEditingIndex(null);
        setShowForm(true);
      }}
      className="bg-purple-600 text-white px-4 py-2 rounded w-full sm:w-40"
    >
      Create Expenses
    </button>
  </div>
</div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full table-auto text-sm border text-left min-w-[400px]">
          <thead>
            <tr className="bg-gray-200">
              <th className="px-2 py-2">Expenses Name</th>
              <th className="px-2 py-2">Date</th>
              <th className="px-2 py-2">Amount</th>
              <th className="px-2 py-2">Description</th>
              <th className="px-2 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {expenses.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-4 text-gray-500">No expenses found.</td>
              </tr>
            ) : (
              expenses.map((item, index) => (
                <tr key={item.id || index} className="border-t">
                  <td className="px-2 py-2 break-all">{item.name || item.expenseName}</td>
                  <td className="px-2 py-2">{item.date}</td>
                  <td className="px-2 py-2">₹ {parseFloat(item.amount).toFixed(2)}</td>
                  <td className="px-2 py-2 break-all">{item.description}</td>
                  <td className="px-2 py-2 space-x-2">
                    <button
                      onClick={() => handleEdit(index)}
                      className="text-blue-500 hover:text-blue-700"
                      title="Edit"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleDelete(index)}
                      className="text-red-500 hover:text-red-700"
                      title="Delete"
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination UI */}
      <div className="flex justify-center items-center py-4 gap-3">
  <button
    onClick={handlePrevPage}
    disabled={page === 0}
    className={`px-4 py-1 rounded-md text-sm transition
      ${page === 0 ? "bg-gray-300 text-gray-500 cursor-not-allowed" : "bg-blue-600 text-white hover:bg-blue-700"}`}
  >
    Prev
  </button>

  <span className="text-base font-semibold text-gray-800">
    Page {page + 1} of {totalPages}
  </span>

  <button
    onClick={handleNextPage}
    disabled={page >= totalPages - 1}
    className={`px-4 py-1 rounded-md text-sm transition
      ${page >= totalPages - 1 ? "bg-gray-300 text-gray-500 cursor-not-allowed" : "bg-blue-600 text-white hover:bg-blue-700"}`}
  >
    Next
  </button>
</div>


      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white p-4 sm:p-6 rounded w-[95vw] max-w-lg">
            <h3 className="text-lg font-semibold mb-4">
              {editingIndex !== null ? 'Edit Expense' : 'Enter the Expenses Details'}
            </h3>
            <input
              className="w-full mb-2 border p-2"
              placeholder="Type the expense name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <input
              type="date"
              placeholder='date'
              className="w-full mb-2 border p-2"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
            <input
              type="number"
              className="w-full mb-2 border p-2"
              placeholder="₹"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              required
            />
            <textarea
              className="w-full mb-4 border p-2"
              placeholder="1 - 100 characters"
              maxLength={100}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
            <div className="flex justify-between">
              <button
                onClick={() => {
                  setShowForm(false);
                  setEditingIndex(null);
                }}
                className="text-gray-500"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="bg-purple-600 text-white px-4 py-1 rounded"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Expenses;
