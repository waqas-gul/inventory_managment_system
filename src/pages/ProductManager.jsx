import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import {
  FaPlus,
  FaTrash,
  FaArrowLeft,
  FaBoxes,
  FaSpinner,
  FaCheckCircle,
  FaExclamationCircle,
  FaSearch,
  FaFilter,
  FaEdit,
  FaEye,
} from "react-icons/fa";

export default function ProductManager() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const [products, setProducts] = useState([]);
  const [successMessage, setSuccessMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [formData, setFormData] = useState({
    category: "Nimko",
    itemName: "",
    description: "",
    unit: "Ctn",
    price: 0,
  });

  const categories = ["Nimko", "Sweets", "Beverages", "Snacks", "Other"];
  const units = ["Ctn", "Box", "Pcs", "Kg", "L", "Bag"];

  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    setLoading(true);
    setErr("");
    setSuccessMessage("");
    try {
      const r = await api.getProducts();

      if (!r.ok) {
        setErr(r.error || "Failed to load products");
        setProducts([]);
        return;
      }

      setProducts(r.products || []);
    } catch (e) {
      console.error("Error loading products:", e);
      setErr("Error loading products: " + String(e));
      setProducts([]);
    }
    setLoading(false);
  }

  async function onAddProduct(e) {
    e.preventDefault();
    setSaving(true);
    setErr("");
    setSuccessMessage("");

    if (!formData.itemName.trim()) {
      setErr("Item name is required");
      setSaving(false);
      return;
    }

    try {
      const r = await api.createProduct({
        category: formData.category,
        itemName: formData.itemName,
        description: formData.description,
        unit: formData.unit,
        price: Number(formData.price || 0),
      });

      if (!r.ok) {
        setErr(r.error || "Failed to create product");
      } else {
        setFormData({
          category: "Nimko",
          itemName: "",
          description: "",
          unit: "Ctn",
          price: 0,
        });
        setSuccessMessage("Product added successfully!");
        await loadProducts();

        setTimeout(() => {
          setSuccessMessage("");
        }, 3000);
      }
    } catch (e) {
      setErr("Error: " + String(e));
    }
    setSaving(false);
  }

  async function onDeleteProduct(productId, productName) {
    if (!window.confirm(`Are you sure you want to delete "${productName}"?`))
      return;

    setErr("");
    setSuccessMessage("");
    try {
      const r = await api.deleteProduct(productId);
      if (!r.ok) {
        setErr(r.error || "Failed to delete product");
      } else {
        setSuccessMessage("Product deleted successfully!");
        await loadProducts();

        setTimeout(() => {
          setSuccessMessage("");
        }, 3000);
      }
    } catch (e) {
      setErr("Error: " + String(e));
    }
  }

  // Filter products
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === "All" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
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
                  Product Manager
                </h1>
                <p className="text-gray-600 text-sm">Manage your products</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full">
                {products.length} products
              </span>
              <button
                onClick={loadProducts}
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

        {/* Add Product Form */}
        <div className="bg-white rounded-lg border border-gray-200 p-5 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FaPlus className="h-5 w-5 text-blue-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">
              Add New Product
            </h2>
          </div>

          <form onSubmit={onAddProduct} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={formData.category}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, category: e.target.value }))
                  }
                  disabled={saving}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Item Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Item Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={formData.itemName}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, itemName: e.target.value }))
                  }
                  placeholder="Enter product name"
                  required
                  disabled={saving}
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={formData.description}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Enter description"
                disabled={saving}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {/* Unit */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Unit
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={formData.unit}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, unit: e.target.value }))
                  }
                  disabled={saving}
                >
                  {units.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500">$</span>
                  </div>
                  <input
                    type="number"
                    className="w-full pl-8 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        price: Number(e.target.value || 0),
                      }))
                    }
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    disabled={saving}
                  />
                </div>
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
                  Add Product
                </>
              )}
            </button>
          </form>
        </div>

        {/* Products List */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          {/* List Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <FaBoxes className="h-5 w-5 text-gray-600" />
                  Product List
                </h2>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-gray-600">Total:</span>
                <span className="font-semibold">
                  {filteredProducts.length} items
                </span>
              </div>
            </div>

            {/* Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaSearch className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="w-full sm:w-48 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaFilter className="h-4 w-4 text-gray-400" />
                </div>
                <select
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="All">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Products Table */}
          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex items-center justify-center p-8">
                <div className="text-center">
                  <FaSpinner className="h-8 w-8 text-blue-600 animate-spin mx-auto mb-3" />
                  <p className="text-gray-600">Loading products...</p>
                </div>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-8">
                <FaBoxes className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-600">
                  {searchTerm || selectedCategory !== "All"
                    ? "No products match your search"
                    : "No products added yet"}
                </p>
                {(searchTerm || selectedCategory !== "All") && (
                  <button
                    onClick={() => {
                      setSearchTerm("");
                      setSelectedCategory("All");
                    }}
                    className="mt-2 text-sm text-blue-600 hover:text-blue-800"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Product
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Unit
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Price
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredProducts.map((p, index) => (
                    <tr
                      key={p.productId}
                      className={`hover:bg-gray-50 ${index % 2 === 0 ? "bg-white" : "bg-gray-50/50"}`}
                    >
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-medium text-gray-900">
                            {p.itemName}
                          </p>
                          <p className="text-sm text-gray-500 mt-1 line-clamp-1">
                            {p.description || "No description"}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            ID: {p.productId}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            p.category === "Nimko"
                              ? "bg-orange-100 text-orange-800"
                              : p.category === "Sweets"
                                ? "bg-pink-100 text-pink-800"
                                : p.category === "Beverages"
                                  ? "bg-blue-100 text-blue-800"
                                  : p.category === "Snacks"
                                    ? "bg-green-100 text-green-800"
                                    : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {p.category}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-gray-700">{p.unit}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-gray-900">
                          ${Number(p.price).toFixed(2)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() =>
                            onDeleteProduct(p.productId, p.itemName)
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
          {filteredProducts.length > 0 && !loading && (
            <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="text-sm text-gray-600">
                  Showing {filteredProducts.length} of {products.length}{" "}
                  products
                  {(searchTerm || selectedCategory !== "All") && (
                    <span className="ml-2">
                      • Filtered by:
                      {searchTerm && ` "${searchTerm}"`}
                      {selectedCategory !== "All" && ` ${selectedCategory}`}
                    </span>
                  )}
                </div>
                <div className="text-sm text-gray-600">
                  Total value:{" "}
                  <span className="font-semibold">
                    $
                    {filteredProducts
                      .reduce((sum, p) => sum + Number(p.price), 0)
                      .toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
