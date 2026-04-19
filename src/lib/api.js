const GAS_URL = import.meta.env.VITE_GAS_URL;

/* ============================
   POST (NO HEADERS – CRITICAL)
   ============================ */
async function post(action, payload) {
    console.log("📤 POST Request:", { action, payload });

    const res = await fetch(GAS_URL, {
        method: "POST",
        body: JSON.stringify({ action, payload }), // no headers
    });

    if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
    }

    const data = await res.json();
    console.log("✅ POST Response:", data);
    return data;
}

/* ============================
   GET (SAFE)
   ============================ */
async function get(params) {
    console.log("📥 GET Request:", params);

    const url = new URL(GAS_URL);
    Object.entries(params).forEach(([k, v]) =>
        url.searchParams.set(k, v)
    );

    console.log("🔗 Full URL:", url.toString());

    const res = await fetch(url.toString());

    if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
    }

    const data = await res.json();
    console.log("✅ GET Response:", data);
    return data;
}

/* ============================
   API EXPORT
   ============================ */
export const api = {
    listInvoices: () => get({ action: "listInvoices" }),
    getInvoice: (invoiceNo) => get({ action: "getInvoice", invoiceNo }),
    getNextInvoiceNo: () => get({ action: "getNextInvoiceNo" }),
    createInvoice: (invoice) => post("createInvoice", invoice),
    updateInvoice: (invoice) => post("updateInvoice", invoice),
    deleteInvoice: (invoiceNo) => post("deleteInvoice", { invoiceNo }),
    getProducts: () => get({ action: "getProducts" }),
    getCustomers: () => get({ action: "getCustomers" }),
    createProduct: (product) => post("createProduct", product),
    createCustomer: (customer) => post("createCustomer", customer),
    deleteProduct: (productId) => post("deleteProduct", { productId }),
    deleteCustomer: (customerId) => post("deleteCustomer", { customerId }),
};
