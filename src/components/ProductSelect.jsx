import React from "react";

export default function ProductSelect({ products, value, onChange }) {
  return (
    <select
      className="w-full border rounded p-1"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">Select product</option>
      {products.map((p) => (
        <option key={p.productId} value={p.productId}>
          {p.itemName}
        </option>
      ))}
    </select>
  );
}
