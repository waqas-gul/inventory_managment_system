import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../lib/api";
import InvoicePrint from "../components/InvoicePrint";
import { FaSpinner, FaExclamationCircle } from "react-icons/fa";

export default function InvoiceView() {
  const { invoiceNo } = useParams();
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [invoice, setInvoice] = useState(null);
  const [items, setItems] = useState([]);

  useEffect(() => {
    loadInvoice();
  }, [invoiceNo]);

  async function loadInvoice() {
    setLoading(true);
    setErr("");
    try {
      const r = await api.getInvoice(invoiceNo);
      if (!r.ok) {
        setErr(r.error || "Failed to load invoice");
      } else {
        setInvoice(r.invoice);
        setItems(r.items || []);
      }
    } catch (e) {
      setErr("Error: " + String(e));
    }
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="w-8 h-8 animate-spin text-gray-600 mx-auto mb-3" />
          <p className="text-gray-600">Loading invoice...</p>
        </div>
      </div>
    );
  }

  if (err) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-5xl mx-auto">
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            <div className="flex items-start gap-2">
              <FaExclamationCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium">{err}</p>
              </div>
            </div>
            <Link
              to="/invoices"
              className="inline-block mt-3 px-3 py-1.5 bg-white border border-red-300 text-red-700 rounded text-sm hover:bg-red-50"
            >
              Back to Invoices
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-5xl mx-auto">
        <div className="no-print flex items-center justify-between mb-6">
          <div className="space-x-2">
            <Link
              to="/invoices"
              className="px-3 py-2 border border-gray-300 bg-white rounded hover:bg-gray-50"
            >
              Back
            </Link>
            <Link
              to={`/invoices/${invoiceNo}/edit`}
              className="px-3 py-2 border border-gray-300 bg-white rounded hover:bg-gray-50"
            >
              Edit
            </Link>
          </div>

          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Print / Save PDF
          </button>
        </div>

        <div className="print-area">
          <InvoicePrint invoice={invoice} items={items} />
        </div>

        {/* Print instructions */}
        <div className="no-print mt-6 p-3 bg-blue-50 border border-blue-200 rounded text-sm text-blue-700">
          <p>
            <strong>Note:</strong> Click "Print / Save PDF" to print this
            invoice or save it as a PDF.
          </p>
        </div>
      </div>
    </div>
  );
}
