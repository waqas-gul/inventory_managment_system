import React, { useEffect, useMemo, useState, useRef } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { api } from "../lib/api";
import { n0, fmtRs } from "../lib/money";
import {
  FaPlus,
  FaTrash,
  FaUser,
  FaBox,
  FaCalendar,
  FaTag,
  FaRupeeSign,
  FaFileInvoice,
  FaArrowLeft,
  FaSave,
  FaSpinner,
  FaExclamationCircle,
  FaChevronDown,
  FaSearch,
  FaPercentage,
  FaClipboardList,
  FaInfoCircle,
} from "react-icons/fa";

const emptyItem = () => ({
  category: "Nimko",
  serial: 1,
  item: "",
  description: "",
  site: "Disp",
  qty: 0,
  unit: "Ctn",
  price: 0,
  origAmt: 0,
  disc: 0,
  amount: 0,
});

function recalcItem(it) {
  const qty = n0(it.qty);
  const price = n0(it.price);
  const disc = n0(it.disc);
  const origAmt = qty * price;
  const amount = Math.max(0, origAmt - disc);
  return { ...it, qty, price, disc, origAmt, amount };
}

export default function InvoiceEditor({ mode }) {
  const nav = useNavigate();
  const params = useParams();
  const invoiceNoParam = params.invoiceNo;

  const [loading, setLoading] = useState(mode === "edit");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const [customerInputValue, setCustomerInputValue] = useState("");
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(null);
  const [categoryInputValue, setCategoryInputValue] = useState({});
  const [showProductDropdown, setShowProductDropdown] = useState(null);
  const [productInputValue, setProductInputValue] = useState({});

  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);

  const [invoice, setInvoice] = useState({
    invoiceNo: "",
    date: new Date().toISOString().slice(0, 10),
    customerName: "",
    customerAddress: "",
    salesRep: "Super Administrator",
  });

  const [items, setItems] = useState([recalcItem(emptyItem())]);

  const categories = [
    "Nimko",
    "Sweets",
    "Bakery",
    "Dairy",
    "Beverages",
    "Other",
  ];

  const grandTotal = useMemo(
    () => items.reduce((s, it) => s + n0(it.amount), 0),
    [items],
  );

  useEffect(() => {
    api.getProducts().then((r) => r.ok && setProducts(r.products));
    api.getCustomers().then((r) => r.ok && setCustomers(r.customers));
    (async () => {
      setLoading(true);
      setErr("");

      if (mode === "edit") {
        const r = await api.getInvoice(invoiceNoParam);
        if (!r.ok) {
          setErr(r.error || "Failed");
        } else {
          setInvoice({
            invoiceNo: r.invoice.invoiceNo,
            date: r.invoice.date,
            customerName: r.invoice.customerName,
            customerAddress: r.invoice.customerAddress,
            salesRep: r.invoice.salesRep || "Super Administrator",
          });
          const loadedItems = (r.items || []).map((it, i) =>
            recalcItem({
              category: it.category,
              serial: Number(it.serial || i + 1),
              item: it.item,
              description: it.description,
              site: it.site || "Disp",
              qty: Number(it.qty || 0),
              unit: it.unit || "Ctn",
              price: Number(it.price || 0),
              disc: Number(it.disc || 0),
              origAmt: Number(it.origAmt || 0),
              amount: Number(it.amount || 0),
            }),
          );
          setItems(
            loadedItems.length ? loadedItems : [recalcItem(emptyItem())],
          );
        }
      } else {
        const r = await api.getNextInvoiceNo();
        if (r.ok) {
          setInvoice((prev) => ({
            ...prev,
            invoiceNo: r.invoiceNo,
          }));
        }
      }
      setLoading(false);
    })();
  }, [mode, invoiceNoParam]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".customer-dropdown-container")) {
        setShowCustomerDropdown(false);
      }
      if (!e.target.closest(".category-dropdown-container")) {
        setShowCategoryDropdown(null);
      }
      if (!e.target.closest(".product-dropdown-container")) {
        setShowProductDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function addRow(afterIndex = null) {
    setItems((prev) => {
      const nextSerial = prev.length
        ? Math.max(...prev.map((p) => Number(p.serial || 0))) + 1
        : 1;
      const newItem = recalcItem({ ...emptyItem(), serial: nextSerial });

      if (afterIndex === null) {
        return [...prev, newItem];
      } else {
        const newItems = [...prev];
        newItems.splice(afterIndex + 1, 0, newItem);
        return newItems;
      }
    });
  }

  function deleteRow(idx) {
    if (items.length === 1) {
      setItems([recalcItem(emptyItem())]);
    } else {
      setItems((prev) => prev.filter((_, i) => i !== idx));
    }
  }

  function updateRow(idx, patch) {
    setItems((prev) =>
      prev.map((it, i) => (i === idx ? recalcItem({ ...it, ...patch }) : it)),
    );
  }

  function selectCustomer(customer) {
    setInvoice({
      ...invoice,
      customerName: customer.customerName,
      customerAddress: customer.address,
    });
    setCustomerInputValue("");
    setShowCustomerDropdown(false);
  }

  function handleCustomerInputKeyDown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      const value = customerInputValue.trim();
      if (value) {
        setInvoice((p) => ({ ...p, customerName: value }));
        setCustomerInputValue("");
        setShowCustomerDropdown(false);
      }
    }
  }

  function handleCategoryInputKeyDown(e, idx) {
    if (e.key === "Enter") {
      e.preventDefault();
      const value = (categoryInputValue[idx] || "").trim();
      if (value) {
        updateRow(idx, { category: value });
        setCategoryInputValue((prev) => ({ ...prev, [idx]: "" }));
        setShowCategoryDropdown(null);
      }
    } else if (e.key === "Tab" && idx === items.length - 1 && !e.shiftKey) {
      e.preventDefault();
      addRow();
      setTimeout(() => {
        const nextInput = document.querySelector(
          `[data-row="${idx + 1}"] input`,
        );
        nextInput?.focus();
      }, 50);
    }
  }

  function selectCategory(idx, category) {
    updateRow(idx, { category });
    setCategoryInputValue((prev) => ({ ...prev, [idx]: "" }));
    setShowCategoryDropdown(null);
  }

  function selectProduct(idx, product) {
    updateRow(idx, {
      item: product.itemName,
      category: product.category,
      description: product.description,
      unit: product.unit,
      price: product.price,
      productId: product.productId,
    });
    setProductInputValue((prev) => ({ ...prev, [idx]: "" }));
    setShowProductDropdown(null);
  }

  function handleProductInputKeyDown(e, idx) {
    if (e.key === "Enter") {
      e.preventDefault();
      const value = (productInputValue[idx] || "").trim();
      if (value) {
        updateRow(idx, { item: value });
        setProductInputValue((prev) => ({ ...prev, [idx]: "" }));
        setShowProductDropdown(null);
      }
    } else if (e.key === "Tab" && idx === items.length - 1 && !e.shiftKey) {
      e.preventDefault();
      addRow();
      setTimeout(() => {
        const nextInput = document.querySelector(
          `[data-row="${idx + 1}"] input`,
        );
        nextInput?.focus();
      }, 50);
    }
  }

  function handleKeyDown(e, idx) {
    if (e.key === "Tab" && idx === items.length - 1 && !e.shiftKey) {
      e.preventDefault();
      addRow();
      setTimeout(() => {
        const nextInput = document.querySelector(
          `[data-row="${idx + 1}"] input`,
        );
        nextInput?.focus();
      }, 50);
    }
  }

  async function onSave() {
    setSaving(true);
    setErr("");

    const payload = {
      ...invoice,
      items,
      grandTotal,
    };

    const r =
      mode === "edit"
        ? await api.updateInvoice(payload)
        : await api.createInvoice(payload);

    if (!r.ok) {
      setErr(r.error || "Save failed");
      setSaving(false);
      return;
    }

    const finalNo = r.invoiceNo || invoice.invoiceNo;
    nav(`/invoices/${finalNo}`);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading invoice data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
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
                  {mode === "edit"
                    ? `Edit Invoice ${invoice.invoiceNo}`
                    : "Create New Invoice"}
                </h1>
                <p className="text-gray-600 text-sm">
                  {mode === "edit"
                    ? "Update invoice details"
                    : "Fill in customer and item details"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={onSave}
                disabled={saving}
                className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {saving ? (
                  <>
                    <FaSpinner className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <FaSave className="h-4 w-4" />
                    Save Invoice
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Error Message */}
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

        {/* Invoice Header */}
        <div className="bg-white rounded-lg border border-gray-200 p-5 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FaFileInvoice className="h-5 w-5 text-gray-600" />
            Invoice Details
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Invoice Number
              </label>
              <input
                className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 font-mono"
                value={invoice.invoiceNo}
                readOnly
                disabled
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <FaCalendar className="inline h-4 w-4 mr-1 text-gray-500" />
                Invoice Date
              </label>
              <input
                type="date"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={invoice.date}
                onChange={(e) =>
                  setInvoice((p) => ({ ...p, date: e.target.value }))
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <FaUser className="inline h-4 w-4 mr-1 text-gray-500" />
                Sales Representative
              </label>
              <input
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={invoice.salesRep}
                onChange={(e) =>
                  setInvoice((p) => ({ ...p, salesRep: e.target.value }))
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <p className="inline h-4 w-4 mr-1 text-gray-500">Rs</p>
                Grand Total
              </label>
              <div className="px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="text-xl font-bold text-blue-700 text-right">
                  {fmtRs(grandTotal)}
                </div>
              </div>
            </div>
          </div>

          {/* Customer Section */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Customer Details
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="customer-dropdown-container">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Customer Name
                </label>
                <div className="relative">
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={
                      showCustomerDropdown
                        ? customerInputValue
                        : invoice.customerName
                    }
                    onChange={(e) => setCustomerInputValue(e.target.value)}
                    onFocus={() => {
                      setShowCustomerDropdown(true);
                      setCustomerInputValue("");
                    }}
                    onKeyDown={handleCustomerInputKeyDown}
                    placeholder="Select or type and press Enter"
                  />
                  <button
                    onClick={() =>
                      setShowCustomerDropdown(!showCustomerDropdown)
                    }
                    className="absolute right-2 top-2.5 text-gray-400 hover:text-gray-600"
                  >
                    <FaChevronDown className="h-4 w-4" />
                  </button>
                </div>

                {/* Customer Dropdown */}
                {showCustomerDropdown && (
                  <div className="absolute z-10 mt-1 w-full max-w-md bg-white rounded-lg shadow-lg border border-gray-200">
                    <div className="p-2 border-b bg-gray-50">
                      <p className="text-xs text-gray-600 px-2">
                        Select a customer or type custom name and press Enter
                      </p>
                    </div>
                    <div className="max-h-60 overflow-y-auto">
                      {customers
                        .filter((c) =>
                          c.customerName
                            .toLowerCase()
                            .includes(customerInputValue.toLowerCase()),
                        )
                        .map((customer) => (
                          <button
                            key={customer.customerId}
                            onClick={() => selectCustomer(customer)}
                            className="w-full text-left p-3 hover:bg-gray-50 border-b last:border-b-0"
                          >
                            <div className="font-medium text-gray-900">
                              {customer.customerName}
                            </div>
                            <div className="text-sm text-gray-600 truncate">
                              {customer.address}
                            </div>
                          </button>
                        ))}
                      {customerInputValue &&
                        customers.filter((c) =>
                          c.customerName
                            .toLowerCase()
                            .includes(customerInputValue.toLowerCase()),
                        ).length === 0 && (
                          <div className="p-3 text-sm text-gray-500">
                            Press Enter to use "{customerInputValue}"
                          </div>
                        )}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Customer Address
                </label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  value={invoice.customerAddress}
                  onChange={(e) =>
                    setInvoice((p) => ({
                      ...p,
                      customerAddress: e.target.value,
                    }))
                  }
                  rows="2"
                  placeholder="Enter customer address..."
                />
              </div>
            </div>
          </div>
        </div>

        {/* Items Section */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden mb-6">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <FaClipboardList className="h-5 w-5 text-gray-600" />
              Items
            </h3>
            <button
              onClick={() => addRow()}
              className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 flex items-center gap-1"
            >
              <FaPlus className="h-3 w-3" />
              Add Item
            </button>
          </div>

          {/* Items Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr className="border-b">
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    #
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Item
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Qty
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Unit
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Discount
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => (
                  <tr
                    key={idx}
                    className="border-b hover:bg-gray-50"
                    data-row={idx}
                  >
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        readOnly
                        className="w-16 px-2 py-1 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 text-center"
                        value={item.serial}
                        onChange={(e) =>
                          updateRow(idx, { serial: e.target.value })
                        }
                        onKeyDown={(e) => handleKeyDown(e, idx)}
                      />
                    </td>
                    <td className="px-3 py-2 category-dropdown-container">
                      <div className="relative">
                        <input
                          className="w-24 px-2 py-1 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                          value={
                            showCategoryDropdown === idx
                              ? categoryInputValue[idx] || ""
                              : item.category
                          }
                          onChange={(e) =>
                            setCategoryInputValue((prev) => ({
                              ...prev,
                              [idx]: e.target.value,
                            }))
                          }
                          onFocus={() => {
                            setShowCategoryDropdown(idx);
                            setCategoryInputValue((prev) => ({
                              ...prev,
                              [idx]: "",
                            }));
                          }}
                          onKeyDown={(e) => handleCategoryInputKeyDown(e, idx)}
                          placeholder="Select or type"
                        />
                        <button
                          onClick={() =>
                            setShowCategoryDropdown(
                              showCategoryDropdown === idx ? null : idx,
                            )
                          }
                          className="absolute right-2 top-1.5 text-gray-400 hover:text-gray-600"
                        >
                          <FaChevronDown className="h-3 w-3" />
                        </button>
                      </div>
                      {showCategoryDropdown === idx && (
                        <div className="absolute z-20 mt-1 w-40 bg-white rounded shadow-lg border border-gray-300 max-h-60 overflow-y-auto">
                          <div className="p-2 border-b bg-gray-50">
                            <p className="text-xs text-gray-600">
                              Select or type custom
                            </p>
                          </div>
                          {categories
                            .filter((cat) =>
                              cat
                                .toLowerCase()
                                .includes(
                                  (categoryInputValue[idx] || "").toLowerCase(),
                                ),
                            )
                            .map((cat) => (
                              <button
                                key={cat}
                                onClick={() => selectCategory(idx, cat)}
                                className="w-full text-left px-3 py-2 hover:bg-gray-50 border-b last:border-b-0 text-sm"
                              >
                                {cat}
                              </button>
                            ))}
                          {categoryInputValue[idx] &&
                            categories.filter((cat) =>
                              cat
                                .toLowerCase()
                                .includes(
                                  categoryInputValue[idx].toLowerCase(),
                                ),
                            ).length === 0 && (
                              <div className="px-3 py-2 text-xs text-gray-500">
                                Press Enter to use "{categoryInputValue[idx]}"
                              </div>
                            )}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2 product-dropdown-container">
                      <div className="relative">
                        <input
                          className="w-32 px-2 py-1 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                          value={
                            showProductDropdown === idx
                              ? productInputValue[idx] || ""
                              : item.item
                          }
                          onChange={(e) =>
                            setProductInputValue((prev) => ({
                              ...prev,
                              [idx]: e.target.value,
                            }))
                          }
                          onFocus={() => {
                            setShowProductDropdown(idx);
                            setProductInputValue((prev) => ({
                              ...prev,
                              [idx]: "",
                            }));
                          }}
                          onKeyDown={(e) => handleProductInputKeyDown(e, idx)}
                          placeholder="Select or type"
                        />
                        <button
                          onClick={() =>
                            setShowProductDropdown(
                              showProductDropdown === idx ? null : idx,
                            )
                          }
                          className="absolute right-2 top-1.5 text-gray-400 hover:text-gray-600"
                        >
                          <FaChevronDown className="h-3 w-3" />
                        </button>
                      </div>
                      {showProductDropdown === idx && (
                        <div className="absolute z-20 mt-1 w-96 bg-white rounded shadow-lg border border-gray-300 max-h-80 overflow-y-auto">
                          <div className="p-2 border-b bg-gray-50">
                            <p className="text-xs text-gray-600">
                              Select a product
                            </p>
                          </div>
                          <div>
                            {products
                              .filter((p) =>
                                p.itemName
                                  .toLowerCase()
                                  .includes(
                                    (
                                      productInputValue[idx] || ""
                                    ).toLowerCase(),
                                  ),
                              )
                              .map((product) => (
                                <button
                                  key={product.productId}
                                  onClick={() => selectProduct(idx, product)}
                                  className="w-full text-left p-2 hover:bg-gray-50 border-b last:border-b-0 text-sm"
                                >
                                  <div className="font-medium text-gray-900">
                                    {product.itemName}
                                  </div>
                                  <div className="text-xs text-gray-600">
                                    <span className="inline-block px-1.5 py-0.5 bg-gray-100 rounded mr-1">
                                      {product.category}
                                    </span>
                                    <span className="truncate">
                                      {product.description}
                                    </span>
                                  </div>
                                  <div className="text-xs font-medium text-blue-600 mt-0.5">
                                    ₹{product.price} per {product.unit}
                                  </div>
                                </button>
                              ))}
                            {productInputValue[idx] &&
                              products.filter((p) =>
                                p.itemName
                                  .toLowerCase()
                                  .includes(
                                    productInputValue[idx].toLowerCase(),
                                  ),
                              ).length === 0 && (
                                <div className="p-2 text-xs text-gray-500">
                                  Press Enter to use "{productInputValue[idx]}"
                                </div>
                              )}
                          </div>
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <input
                        className="w-32 px-2 py-1 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                        value={item.description}
                        onChange={(e) =>
                          updateRow(idx, { description: e.target.value })
                        }
                        onKeyDown={(e) => handleKeyDown(e, idx)}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        step="0.01"
                        className="w-20 px-2 py-1 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 text-right"
                        value={item.qty}
                        onChange={(e) =>
                          updateRow(idx, { qty: e.target.value })
                        }
                        onKeyDown={(e) => handleKeyDown(e, idx)}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <select
                        className="w-20 px-2 py-1 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                        value={item.unit}
                        onChange={(e) =>
                          updateRow(idx, { unit: e.target.value })
                        }
                        onKeyDown={(e) => handleKeyDown(e, idx)}
                      >
                        <option value="Ctn">Ctn</option>
                        <option value="Pcs">Pcs</option>
                        <option value="Kg">Kg</option>
                        <option value="Ltr">Ltr</option>
                        <option value="Box">Box</option>
                        <option value="Pack">Pack</option>
                      </select>
                    </td>
                    <td className="px-3 py-2">
                      <div className="relative">
                        <input
                          type="number"
                          step="0.01"
                          className="w-24 pl-7 pr-2 py-1 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 text-right"
                          value={item.price}
                          onChange={(e) =>
                            updateRow(idx, { price: e.target.value })
                          }
                          onKeyDown={(e) => handleKeyDown(e, idx)}
                        />
                        <span className="absolute left-2 top-1.5 text-gray-500 text-sm">
                          Rs
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <div className="relative">
                        <input
                          type="number"
                          step="0.01"
                          className="w-20 pl-7 pr-2 py-1 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 text-right"
                          value={item.disc}
                          onChange={(e) =>
                            updateRow(idx, { disc: e.target.value })
                          }
                          onKeyDown={(e) => handleKeyDown(e, idx)}
                        />
                        <span className="absolute left-2 top-1.5 text-gray-500 text-sm">
                          Rs
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <div className="font-medium text-gray-900 text-right">
                        {fmtRs(item.amount)}
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <button
                        onClick={() => deleteRow(idx)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                        title="Delete"
                      >
                        <FaTrash className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Add Row Button */}
          <div className="p-3 border-t">
            <button
              onClick={() => addRow()}
              className="w-full py-2 border border-dashed border-gray-300 rounded text-gray-600 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50 flex items-center justify-center gap-1 text-sm"
            >
              <FaPlus className="h-3 w-3" />
              Add Another Item
            </button>
          </div>
        </div>

        {/* Summary Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-5 mb-6">
          <div className="grid md:grid-cols-4 gap-4">
            <div className="p-3 border border-gray-200 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">Total Items</div>
              <div className="text-xl font-bold text-gray-900">
                {items.length}
              </div>
            </div>
            <div className="p-3 border border-gray-200 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">Total Quantity</div>
              <div className="text-xl font-bold text-gray-900">
                {items.reduce((sum, it) => sum + n0(it.qty), 0).toFixed(2)}
              </div>
            </div>
            <div className="p-3 border border-gray-200 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">Total Discount</div>
              <div className="text-xl font-bold text-red-600">
                {fmtRs(items.reduce((sum, it) => sum + n0(it.disc), 0))}
              </div>
            </div>
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="text-sm text-blue-700 mb-1">Grand Total</div>
              <div className="text-2xl font-bold text-blue-700">
                {fmtRs(grandTotal)}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Tips */}
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-start gap-2">
            <FaInfoCircle className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-yellow-800 mb-2">Quick Tips</p>
              <ul className="text-sm text-yellow-700 space-y-1">
                <li>• Click dropdown arrows or type to search for options</li>
                <li>• Type custom values and press Enter to use them</li>
                <li>• Press Tab on the last field to add a new row</li>
                <li>• Select products to auto-fill their details</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
