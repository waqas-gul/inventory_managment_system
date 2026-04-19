import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { fmtRs } from "../lib/money";
import {
  FaPlus,
  FaEye,
  FaEdit,
  FaTrash,
  FaFileInvoiceDollar,
  FaUsers,
  FaBox,
  FaDownload,
  FaFilter,
  FaSearch,
  FaSort,
  FaFilePdf,
  FaEnvelope,
} from "react-icons/fa";
import { FiRefreshCw } from "react-icons/fi";

export default function InvoiceList() {
  const [loading, setLoading] = useState(true);
  const [invoices, setInvoices] = useState([]);
  const [filteredInvoices, setFilteredInvoices] = useState([]);
  const [err, setErr] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");

  async function load() {
    setLoading(true);
    setErr("");
    try {
      const r = await api.listInvoices();
      if (!r.ok) {
        setErr(r.error || "Failed to load invoices");
        setInvoices([]);
      } else {
        setInvoices(r.invoices || []);
      }
    } catch (error) {
      setErr("Network error occurred");
      console.error(error);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  // Filter and sort invoices
  useEffect(() => {
    let result = [...invoices];

    // Apply search filter
    if (searchTerm) {
      result = result.filter(
        (inv) =>
          inv.invoiceNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          inv.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          inv.date?.includes(searchTerm),
      );
    }

    // Apply status filter
    if (statusFilter !== "all") {
      result = result.filter((inv) => inv.status === statusFilter);
    }

    // Apply sorting
    result.sort((a, b) => {
      let aVal, bVal;
      switch (sortBy) {
        case "date":
          aVal = new Date(a.date);
          bVal = new Date(b.date);
          break;
        case "amount":
          aVal = a.grandTotal || 0;
          bVal = b.grandTotal || 0;
          break;
        case "number":
          aVal = a.invoiceNo || "";
          bVal = b.invoiceNo || "";
          break;
        default:
          aVal = new Date(a.date);
          bVal = new Date(b.date);
      }

      if (sortOrder === "asc") {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });

    setFilteredInvoices(result);
  }, [invoices, searchTerm, statusFilter, sortBy, sortOrder]);

  async function onDelete(invoiceNo) {
    if (
      !confirm(
        `Are you sure you want to delete invoice ${invoiceNo}? This action cannot be undone.`,
      )
    )
      return;

    const r = await api.deleteInvoice(invoiceNo);
    if (!r.ok) {
      alert(r.error || "Delete failed");
    } else {
      // Update local state
      setInvoices((prev) => prev.filter((inv) => inv.invoiceNo !== invoiceNo));
    }
  }

  function getStatusColor(status) {
    switch (status?.toLowerCase()) {
      case "paid":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "overdue":
        return "bg-red-100 text-red-800";
      case "draft":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-blue-100 text-blue-800";
    }
  }

  return (
    <div className="space-y-6 p-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Invoices</h1>
          <p className="text-gray-600 mt-1">
            {filteredInvoices.length} invoice
            {filteredInvoices.length !== 1 ? "s" : ""} found
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mt-4 md:mt-0">
          <button
            onClick={load}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg 
                     hover:bg-gray-50 transition-colors"
          >
            <FiRefreshCw className={`mr-2 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>

          <Link
            to="/customers"
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg 
                     hover:bg-gray-50 transition-colors"
          >
            <FaUsers className="mr-2" />
            Customers
          </Link>

          <Link
            to="/products"
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg 
                     hover:bg-gray-50 transition-colors"
          >
            <FaBox className="mr-2" />
            Products
          </Link>

          <Link
            to="/invoices/new"
            className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 
                     text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-sm"
          >
            <FaPlus className="mr-2" />
            New Invoice
          </Link>
        </div>
      </div>

      {/* Error Message */}
      {err && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-red-400"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium">{err}</p>
            </div>
          </div>
        </div>
      )}

      {/* Filters and Search */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <FaSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search invoices, customers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg 
                       focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg 
                     focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
          </select>

          {/* Sort By */}
          <div className="flex space-x-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg 
                       focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="date">Sort by Date</option>
              <option value="amount">Sort by Amount</option>
              <option value="number">Sort by Invoice No</option>
            </select>
            <button
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <FaSort className={sortOrder === "desc" ? "rotate-180" : ""} />
            </button>
          </div>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Loading invoices...</p>
          </div>
        ) : filteredInvoices.length === 0 ? (
          <div className="p-8 text-center">
            <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <FaFileInvoiceDollar className="text-2xl text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No invoices found
            </h3>
            <p className="text-gray-500 mb-6">
              {invoices.length === 0
                ? "Get started by creating your first invoice."
                : "Try adjusting your search or filter to find what you're looking for."}
            </p>
            <Link
              to="/invoices/new"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <FaPlus className="mr-2" />
              Create Invoice
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Invoice Details
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredInvoices.map((inv) => (
                  <tr
                    key={inv.invoiceNo}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <Link
                          to={`/invoices/${inv.invoiceNo}`}
                          className="text-sm font-semibold text-blue-600 hover:text-blue-800"
                        >
                          {inv.invoiceNo}
                        </Link>
                        {inv.description && (
                          <p className="text-xs text-gray-500 mt-1 truncate max-w-xs">
                            {inv.description}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {inv.customerName || "N/A"}
                      </div>
                      {inv.customerEmail && (
                        <div className="text-xs text-gray-500">
                          {inv.customerEmail}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{inv.date}</div>
                      {inv.dueDate && inv.dueDate !== inv.date && (
                        <div className="text-xs text-gray-500">
                          Due: {inv.dueDate}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(inv.status)}`}
                      >
                        {inv.status || "Draft"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-gray-900">
                        {fmtRs(inv.grandTotal)}
                      </div>
                      {inv.taxAmount > 0 && (
                        <div className="text-xs text-gray-500">
                          Tax: {fmtRs(inv.taxAmount)}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <Link
                          to={`/invoices/${inv.invoiceNo}`}
                          className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded"
                          title="View"
                        >
                          <FaEye />
                        </Link>
                        <Link
                          to={`/invoices/${inv.invoiceNo}/edit`}
                          className="p-2 text-green-600 hover:text-green-800 hover:bg-green-50 rounded"
                          title="Edit"
                        >
                          <FaEdit />
                        </Link>
                        <button
                          onClick={() => onDelete(inv.invoiceNo)}
                          className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded"
                          title="Delete"
                        >
                          <FaTrash />
                        </button>
                        <button
                          className="p-2 text-purple-600 hover:text-purple-800 hover:bg-purple-50 rounded"
                          title="Download PDF"
                          onClick={() =>
                            alert("PDF download feature to be implemented")
                          }
                        >
                          <FaFilePdf />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Stats Summary */}
      {!loading && filteredInvoices.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
            <div className="text-sm text-gray-500">Total Invoices</div>
            <div className="text-2xl font-bold text-gray-800">
              {filteredInvoices.length}
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
            <div className="text-sm text-gray-500">Total Amount</div>
            <div className="text-2xl font-bold text-gray-800">
              {fmtRs(
                filteredInvoices.reduce(
                  (sum, inv) => sum + (inv.grandTotal || 0),
                  0,
                ),
              )}
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
            <div className="text-sm text-gray-500">Paid Invoices</div>
            <div className="text-2xl font-bold text-green-600">
              {filteredInvoices.filter((inv) => inv.status === "paid").length}
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
            <div className="text-sm text-gray-500">Pending</div>
            <div className="text-2xl font-bold text-yellow-600">
              {
                filteredInvoices.filter(
                  (inv) => inv.status === "pending" || !inv.status,
                ).length
              }
            </div>
          </div>
        </div>
      )}

      {/* Footer Note */}
      {!loading && (
        <div className="text-center text-xs text-gray-500 pt-4 border-t border-gray-200">
          <p>
            Backend: Google Apps Script + Sheets • {filteredInvoices.length}{" "}
            invoice{filteredInvoices.length !== 1 ? "s" : ""} displayed
          </p>
          <p className="mt-1">
            <button
              onClick={load}
              className="text-blue-600 hover:text-blue-800"
            >
              Refresh data
            </button>
            {filteredInvoices.length < invoices.length && (
              <span className="ml-2">
                • Filtered from {invoices.length} total invoices
              </span>
            )}
          </p>
        </div>
      )}
    </div>
  );
}
