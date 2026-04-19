import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import InvoiceList from "./pages/InvoiceList";
import InvoiceEditor from "./pages/InvoiceEditor";
import InvoiceView from "./pages/InvoiceView";
import CustomerManager from "./pages/CustomerManager";
import ProductManager from "./pages/ProductManager";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/invoices" replace />} />
        <Route path="/invoices" element={<InvoiceList />} />
        <Route path="/invoices/new" element={<InvoiceEditor mode="create" />} />
        <Route
          path="/invoices/:invoiceNo/edit"
          element={<InvoiceEditor mode="edit" />}
        />
        <Route path="/invoices/:invoiceNo" element={<InvoiceView />} />
        <Route path="/customers" element={<CustomerManager />} />
        <Route path="/products" element={<ProductManager />} />
      </Routes>
    </Layout>
  );
}
