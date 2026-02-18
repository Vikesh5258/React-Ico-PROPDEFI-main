import React, { useState, useEffect } from "react";
import Layout from "./Layouts/Sidebar";
import axios from "axios";
import { ICO } from "../../Utils/Configs";
import { showErrorToast, showSuccessToast } from "../../Utils/toast";
import { Trash2, Edit2, Save, X } from "lucide-react";

export default function SalesList() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sales, setSales] = useState([]);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [editingSale, setEditingSale] = useState(null);
  const [deletingSaleId, setDeletingSaleId] = useState(null);

  const [formData, setFormData] = useState({
    type: "",
    name: "",
    quantity: "",
    minimum: "",
    maximum: "",
    start_at: "",
    end_at: "",
  });
  const [errors, setErrors] = useState({});

  // Format number with proper decimal places
  const formatNumber = (value, decimals = 2) => {
    if (value === null || value === undefined || value === "") return "0";
    const num = parseFloat(value);
    if (isNaN(num)) return "0";
    return num.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: decimals
    });
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return "";
    try {
      return new Date(dateString).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  // Fetch sales from API
  useEffect(() => {
    fetchSales();
  }, []);

  const fetchSales = async () => {
    try {
      const res = await axios.get(`${ICO.SERVER_URL}/api/admin/getActiveSales`);
      setSales(res.data.sales || []);
    } catch (err) {
      showErrorToast("Failed to fetch sales");
    }
  };

  // Handle input change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setFormData({
      type: "",
      name: "",
      quantity: "",
      minimum: "",
      maximum: "",
      start_at: "",
      end_at: "",
    });
    setErrors({});
    setEditingSale(null);
  };

  const handleEdit = (sale) => {
    setEditingSale(sale);
    setFormData({
      type: sale.type,
      name: sale.name,
      quantity: sale.token_quantity,
      minimum: sale.minimum_purchase,
      maximum: sale.maximum_purchase,
      start_at: sale.start_at,
      end_at: sale.end_at,
    });
    setIsModalOpen(true);
  };

  // Validation
  const validateForm = () => {
    let newErrors = {};
    if (!formData.type) newErrors.type = "Type is required";
    if (!formData.name) newErrors.name = "Name is required";
    if (!formData.quantity) newErrors.quantity = "Quantity is required";
    if (!formData.minimum) newErrors.minimum = "Minimum is required";
    if (!formData.maximum) newErrors.maximum = "Maximum is required";
    if (!formData.start_at) newErrors.start_at = "Start date is required";
    if (!formData.end_at) newErrors.end_at = "End date is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    // Check if editing or creating
    if (editingSale) {
      // Update existing sale
      try {
        await axios.post(`${ICO.SERVER_URL}/api/admin/updateSale/${editingSale.id}`, formData);
        setIsModalOpen(false);
        resetForm();
        showSuccessToast("Sale updated successfully");
        fetchSales();
      } catch (err) {
        showErrorToast("Failed to update sale");
      }
    } else {
      // Create new sale - check if already exists
      if (sales.length > 0) {
        showErrorToast("Only one active sale is allowed at a time.");
        return;
      }
      try {
        await axios.post(`${ICO.SERVER_URL}/api/admin/saveNewSale`, formData);
        setIsModalOpen(false);
        resetForm();
        showSuccessToast("Sale created successfully");
        fetchSales();
      } catch (err) {
        showErrorToast("Failed to create sale");
      }
    }
  };

  // Handle delete
  const handleDelete = async (id) => {
    try {
      await axios.get(`${ICO.SERVER_URL}/api/admin/deleteSale/${id}`);
      setIsConfirmOpen(false);
      setDeletingSaleId(null);
      showSuccessToast("Sale deleted successfully");
      fetchSales();
    } catch (err) {
      showErrorToast("Failed to delete sale");
    }
  };

  // Open modal for create
  const openCreateModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  // Open delete confirmation
  const openDeleteConfirm = (id) => {
    setDeletingSaleId(id);
    setIsConfirmOpen(true);
  };

  return (
    <Layout>
      {/* Card */}
      <div className="glow-style text-white shadow-lg rounded-2xl p-6 relative">
        {/* Header with Button */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">Sales List</h2>
          <button
            onClick={openCreateModal}
            className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-medium shadow-md transition"
          >
            + Create Sale
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <div className="glow-style overflow-x-auto rounded-xl p-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-white text-xs uppercase tracking-wide">
                  <th className="px-3 py-2 text-left font-semibold">#</th>
                  <th className="px-3 py-2 text-left font-semibold">Name</th>
                  <th className="px-3 py-2 text-left font-semibold">Type</th>
                  {/* <th className="px-3 py-2 text-left font-semibold">Price</th> */}
                  <th className="px-3 py-2 text-left font-semibold">Quantity</th>
                  <th className="px-3 py-2 text-left font-semibold">Min</th>
                  <th className="px-3 py-2 text-left font-semibold">Max</th>
                  <th className="px-3 py-2 text-left font-semibold">Start</th>
                  <th className="px-3 py-2 text-left font-semibold">End</th>
                  <th className="px-3 py-2 text-center font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sales.length > 0 ? (
                  sales.map((sale, index) => (
                    <tr
                      key={sale.id}
                      className="bg-[#040203] hover:bg-[#040203]/80 transition"
                    >
                      <td className="px-3 py-2 text-white text-xs">{index + 1}</td>
                      <td className="px-3 py-2 font-medium text-white text-xs max-w-[120px] truncate">{sale.name}</td>
                      <td className="px-3 py-2">
                        <span className={`px-2 py-1 text-xs rounded-md ${sale.type === 'Pre-Sale'
                          ? 'bg-[#53A5A7]/20 text-[#53A5A7]'
                          : 'bg-green-500/20 text-green-400'
                          }`}>
                          {sale.type}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-emerald-400 text-xs font-mono">{formatNumber(sale.token_quantity, 0)}</td>
                      <td className="px-3 py-2 text-white text-xs font-mono">{formatNumber(sale.minimum_purchase, 0)}</td>
                      <td className="px-3 py-2 text-white text-xs font-mono">{formatNumber(sale.maximum_purchase, 0)}</td>
                      <td className="px-3 py-2 text-white text-xs whitespace-nowrap">{formatDate(sale.start_at)}</td>
                      <td className="px-3 py-2 text-white text-xs whitespace-nowrap">{formatDate(sale.end_at)}</td>
                      <td className="px-3 py-2">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleEdit(sale)}
                            title="Edit"
                            className="flex items-center gap-1 px-2 py-1 rounded-md border border-[#53A5A7]/20 bg-[#53A5A7]/10 text-[#53A5A7] hover:bg-[#53A5A7] hover:text-white text-xs font-medium transition-all duration-200"
                          >
                            <Edit2 size={12} />
                            <span className="hidden sm:inline">Edit</span>
                          </button>
                          <button
                            onClick={() => openDeleteConfirm(sale.id)}
                            title="Delete"
                            className="flex items-center gap-1 px-2 py-1 rounded-md border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white text-xs font-medium transition-all duration-200"
                          >
                            <Trash2 size={12} />
                            <span className="hidden sm:inline">Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="10"
                      className="px-4 py-8 text-center text-white italic text-sm"
                    >
                      No sales found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50">
          <div className="bg-[#040203] border border-white/10 rounded-xl shadow-xl w-full max-w-lg p-6 relative">
            <button
              onClick={() => {
                setIsModalOpen(false);
                resetForm();
              }}
              className="absolute top-4 right-4 text-white hover:text-white transition"
            >
              <X size={20} />
            </button>

            <h2 className="text-lg text-white font-semibold mb-4">
              {editingSale ? "Edit Sale" : "Add Sale"}
            </h2>
            <form className="space-y-4" onSubmit={handleSubmit}>
              {/* Type */}
              <div>
                <label className="block text-sm font-medium text-white mb-1">Type</label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className={`w-full border rounded-lg px-3 py-2 focus:ring-2 bg-[#041011] text-white focus:ring-emerald-500 outline-none ${errors.type ? "border-red-500" : "border-white/10"
                    }`}
                >
                  <option value="">Select type</option>
                  <option>Pre-Sale</option>
                  <option>Public Sale</option>
                </select>
                {errors.type && <p className="text-red-500 text-xs mt-1">{errors.type}</p>}
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-white mb-1">Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`w-full border rounded-lg px-3 py-2 focus:ring-2 bg-[#041011] text-white focus:ring-emerald-500 outline-none ${errors.name ? "border-red-500" : "border-white/10"
                    }`}
                  placeholder="Enter sale name"
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>

              {/* Qty, Min, Max */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-1">Quantity</label>
                  <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleChange}
                    className={`w-full border rounded-lg px-3 py-2 focus:ring-2 bg-[#041011] text-white focus:ring-emerald-500 outline-none ${errors.quantity ? "border-red-500" : "border-white/10"
                      }`}
                    placeholder="0"
                  />
                  {errors.quantity && <p className="text-red-500 text-xs mt-1">{errors.quantity}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-1">Minimum</label>
                  <input
                    type="number"
                    name="minimum"
                    value={formData.minimum}
                    onChange={handleChange}
                    className={`w-full border rounded-lg px-3 py-2 focus:ring-2 bg-[#041011] text-white focus:ring-emerald-500 outline-none ${errors.minimum ? "border-red-500" : "border-white/10"
                      }`}
                    placeholder="0"
                  />
                  {errors.minimum && <p className="text-red-500 text-xs mt-1">{errors.minimum}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-1">Maximum</label>
                <input
                  type="number"
                  name="maximum"
                  value={formData.maximum}
                  onChange={handleChange}
                  className={`w-full border rounded-lg px-3 py-2 focus:ring-2 bg-[#041011] text-white focus:ring-emerald-500 outline-none ${errors.maximum ? "border-red-500" : "border-white/10"
                    }`}
                  placeholder="0"
                />
                {errors.maximum && <p className="text-red-500 text-xs mt-1">{errors.maximum}</p>}
              </div>

              {/* Start / End */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-1">Start At</label>
                  <input
                    type="datetime-local"
                    name="start_at"
                    value={formData.start_at}
                    onChange={handleChange}
                    min={new Date().toISOString().slice(0, 16)}
                    className={`w-full border rounded-lg px-3 py-2 focus:ring-2 bg-[#041011] text-white focus:ring-emerald-500 outline-none ${errors.start_at ? "border-red-500" : "border-white/10"
                      }`}
                  />
                  {errors.start_at && <p className="text-red-500 text-xs mt-1">{errors.start_at}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-1">End At</label>
                  <input
                    type="datetime-local"
                    name="end_at"
                    value={formData.end_at}
                    onChange={handleChange}
                    min={formData.start_at || new Date().toISOString().slice(0, 16)}
                    className={`w-full border rounded-lg px-3 py-2 focus:ring-2 bg-[#041011] text-white focus:ring-emerald-500 outline-none ${errors.end_at ? "border-red-500" : "border-white/10"
                      }`}
                  />
                  {errors.end_at && <p className="text-red-500 text-xs mt-1">{errors.end_at}</p>}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-medium shadow-md transition"
              >
                {editingSale ? (
                  <span className="flex items-center justify-center gap-2">
                    <Save size={16} />
                    Update Sale
                  </span>
                ) : (
                  "Add Sale"
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isConfirmOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50">
          <div className="bg-[#040203] border border-white/10 rounded-xl shadow-lg w-full max-w-sm p-6 relative">
            <h3 className="text-lg font-semibold text-white mb-4">
              Are you sure?
            </h3>
            <p className="text-sm text-white mb-6">
              This action cannot be undone. Do you really want to delete this sale?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setIsConfirmOpen(false);
                  setDeletingSaleId(null);
                }}
                className="px-4 py-2 rounded-lg bg-[#041011] hover:bg-[#041011]/80 text-white border border-white/10 text-sm font-medium transition"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deletingSaleId)}
                className="px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white text-sm font-medium transition"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
