import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import {
  FaPlus,
  FaTrash,
  FaArrowLeft,
  FaUsers,
  FaSpinner,
  FaCheckCircle,
  FaExclamationCircle,
  FaSearch,
  FaSync,
} from "react-icons/fa";

export default function CustomerManager() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const [customers, setCustomers] = useState([]);
  const [successMessage, setSuccessMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [formData, setFormData] = useState({
    customerName: "",
    address: "",
  });

  useEffect(() => {
    loadCustomers();
  }, []);

  async function loadCustomers() {
    setLoading(true);
    setErr("");
    setSuccessMessage("");
    try {
      const r = await api.getCustomers();

      if (!r.ok) {
        setErr(r.error || "Failed to load customers");
        setCustomers([]);
        return;
      }

      setCustomers(r.customers || []);
    } catch (e) {
      console.error("Error loading customers:", e);
      setErr("Error loading customers: " + String(e));
      setCustomers([]);
    }
    setLoading(false);
  }

  async function onAddCustomer(e) {
    e.preventDefault();
    setSaving(true);
    setErr("");
    setSuccessMessage("");

    if (!formData.customerName.trim()) {
      setErr("Customer name is required");
      setSaving(false);
      return;
    }

    try {
      const r = await api.createCustomer({
        customerName: formData.customerName,
        address: formData.address,
      });

      if (!r.ok) {
        setErr(r.error || "Failed to create customer");
      } else {
        setFormData({ customerName: "", address: "" });
        setSuccessMessage("Customer added successfully!");
        await loadCustomers();

        setTimeout(() => {
          setSuccessMessage("");
        }, 3000);
      }
    } catch (e) {
      setErr("Error: " + String(e));
    }
    setSaving(false);
  }

  async function onDeleteCustomer(customerId, customerName) {
    if (!window.confirm(`Are you sure you want to delete "${customerName}"?`))
      return;

    setErr("");
    setSuccessMessage("");
    try {
      const r = await api.deleteCustomer(customerId);
      if (!r.ok) {
        setErr(r.error || "Failed to delete customer");
      } else {
        setSuccessMessage("Customer deleted successfully!");
        await loadCustomers();

        setTimeout(() => {
          setSuccessMessage("");
        }, 3000);
      }
    } catch (e) {
      setErr("Error: " + String(e));
    }
  }

  // Filter customers
  const filteredCustomers = customers.filter((customer) => {
    return (
      customer.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.address.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Link
                to="/invoices"
                className="p-2 rounded-lg bg-white border hover:bg-gray-50 transition-colors"
                title="Back to Invoices"
              >
                <FaArrowLeft className="h-5 w-5 text-gray-600" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Customer Manager
                </h1>
                <p className="text-gray-600 text-sm">Manage your customers</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full">
                {customers.length} customers
              </span>
              <button
                onClick={loadCustomers}
                disabled={loading}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg"
                title="Refresh"
              >
                <FaSpinner
                  className={`h-5 w-5 ${loading ? "animate-spin" : ""}`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Messages */}
        {err && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-start gap-2">
            <FaExclamationCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium">{err}</p>
            </div>
            <button
              onClick={() => setErr("")}
              className="ml-auto text-red-500 hover:text-red-700"
            >
              ×
            </button>
          </div>
        )}

        {successMessage && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg flex items-start gap-2">
            <FaCheckCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium">{successMessage}</p>
            </div>
            <button
              onClick={() => setSuccessMessage("")}
              className="ml-auto text-green-500 hover:text-green-700"
            >
              ×
            </button>
          </div>
        )}

        {/* Add Customer Form */}
        <div className="bg-white rounded-lg border border-gray-200 p-5 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FaPlus className="h-5 w-5 text-blue-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">
              Add New Customer
            </h2>
          </div>

          <form onSubmit={onAddCustomer} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              {/* Customer Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Customer Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={formData.customerName}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, customerName: e.target.value }))
                  }
                  placeholder="Enter customer name"
                  required
                  disabled={saving}
                />
              </div>

              {/* Address */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, address: e.target.value }))
                  }
                  placeholder="Enter address"
                  disabled={saving}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {saving ? (
                <>
                  <FaSpinner className="h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <FaPlus className="h-4 w-4" />
                  Add Customer
                </>
              )}
            </button>
          </form>
        </div>

        {/* Customers List */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          {/* List Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <FaUsers className="h-5 w-5 text-gray-600" />
                  Customer List
                </h2>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-gray-600">Total:</span>
                <span className="font-semibold">
                  {filteredCustomers.length} customers
                </span>
              </div>
            </div>

            {/* Search */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaSearch className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="text"
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Search customers by name or address..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Customers Table */}
          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex items-center justify-center p-8">
                <div className="text-center">
                  <FaSpinner className="h-8 w-8 text-blue-600 animate-spin mx-auto mb-3" />
                  <p className="text-gray-600">Loading customers...</p>
                </div>
              </div>
            ) : filteredCustomers.length === 0 ? (
              <div className="text-center py-8">
                <FaUsers className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-600">
                  {searchTerm
                    ? "No customers match your search"
                    : "No customers added yet"}
                </p>
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm("")}
                    className="mt-2 text-sm text-blue-600 hover:text-blue-800"
                  >
                    Clear search
                  </button>
                )}
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Customer Name
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Address
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredCustomers.map((c, index) => (
                    <tr
                      key={c.customerId}
                      className={`hover:bg-gray-50 ${index % 2 === 0 ? "bg-white" : "bg-gray-50/50"}`}
                    >
                      <td className="px-4 py-3 font-mono text-sm text-gray-600">
                        #{c.customerId}
                      </td>
                      <td className="px-4 py-3">
                        <div className=" flex items-center  gap-3">
                          <p className="font-medium text-gray-900  ">
                            {c.customerName}
                          </p>
                          <div className="flex items-center mt-1">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-medium text-sm mr-2 ${
                                c.customerId % 7 === 0
                                  ? "bg-blue-500"
                                  : c.customerId % 7 === 1
                                    ? "bg-purple-500"
                                    : c.customerId % 7 === 2
                                      ? "bg-green-500"
                                      : c.customerId % 7 === 3
                                        ? "bg-orange-500"
                                        : c.customerId % 7 === 4
                                          ? "bg-pink-500"
                                          : c.customerId % 7 === 5
                                            ? "bg-indigo-500"
                                            : "bg-teal-500"
                              }`}
                            >
                              {c.customerName.charAt(0).toUpperCase()}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-gray-700">
                          {c.address || "No address provided"}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() =>
                            onDeleteCustomer(c.customerId, c.customerName)
                          }
                          className="px-3 py-1.5 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg border border-red-200 flex items-center gap-1"
                        >
                          <FaTrash className="h-3 w-3" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Footer */}
          {filteredCustomers.length > 0 && !loading && (
            <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="text-sm text-gray-600">
                  Showing {filteredCustomers.length} of {customers.length}{" "}
                  customers
                  {searchTerm && (
                    <span className="ml-2">• Searching: "{searchTerm}"</span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
