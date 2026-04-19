import React, { useMemo } from "react";
import Barcode from "./Barcode";
import { fmtRs, n0 } from "../lib/money";

function groupByCategory(items) {
  const map = new Map();
  items.forEach((it) => {
    const cat = (it.category || "Items").trim();
    if (!map.has(cat)) map.set(cat, []);
    map.get(cat).push(it);
  });
  return Array.from(map.entries());
}

export default function InvoicePrint({ invoice, items }) {
  const grandTotal = useMemo(() => {
    return items.reduce((s, it) => s + n0(it.amount), 0);
  }, [items]);

  const groups = useMemo(() => groupByCategory(items), [items]);

  return (
    <div className="print-area bg-white border border-gray-300 shadow-sm p-6 max-w-5xl mx-auto">
      {/* Top header */}
      <div className="flex items-start justify-between gap-6">
        <div>
          <div className="text-xl font-bold">Aftab & Brothers Corporation</div>
          <div className="text-sm text-gray-700">
            Near PSO Pump Main G T Road Pull Sokai Malakand
          </div>
          <div className="text-sm text-gray-700">
            Phone: 03052168038, Mobile: 03148600400
          </div>
        </div>

        <div className="text-right min-w-[260px]">
          <div className="text-2xl font-bold">Invoice</div>
          <div className="mt-2">
            <Barcode value={invoice?.invoiceNo || ""} />
          </div>
        </div>
      </div>

      <hr className="my-4 border-gray-300" />

      {/* Bill to + meta */}
      <div className="grid grid-cols-12 gap-4 items-start">
        <div className="col-span-7">
          <div className="text-sm font-semibold">Bill to:</div>
          <div className="text-sm">
            — {invoice?.customerName || ""}{" "}
            <span className="text-gray-700">|</span>{" "}
            <span className="text-gray-700">
              {invoice?.customerAddress || ""}
            </span>
          </div>

          <div className="mt-4 text-3xl font-bold">Rs. {fmtRs(grandTotal)}</div>
        </div>

        <div className="col-span-5">
          <div className="grid grid-cols-2 text-sm gap-y-2">
            <div className="font-semibold">Invoice No.</div>
            <div className="text-right">{invoice?.invoiceNo || ""}</div>

            <div className="font-semibold">Invoice Date</div>
            <div className="text-right">{invoice?.date || ""}</div>

            <div className="font-semibold">Sales Rep</div>
            <div className="text-right">
              {invoice?.salesRep || "Super Administrator"}
            </div>
          </div>
        </div>
      </div>

      <hr className="my-4 border-gray-300" />

      <div className="text-sm font-semibold mb-2">Items Detail</div>

      {/* Table */}
      <div className="border border-gray-800">
        <table className="w-full text-xs">
          <thead className="border-b border-gray-800">
            <tr className="bg-white">
              <th className="border-r border-gray-800 p-2 text-left w-[40px]">
                S#
              </th>
              <th className="border-r border-gray-800 p-2 text-left">Item</th>
              <th className="border-r border-gray-800 p-2 text-left w-[180px]">
                Description
              </th>
              <th className="border-r border-gray-800 p-2 text-left w-[70px]">
                Site
              </th>
              <th className="border-r border-gray-800 p-2 text-left w-[80px]">
                Qty
              </th>
              <th className="border-r border-gray-800 p-2 text-right w-[90px]">
                Price
              </th>
              <th className="border-r border-gray-800 p-2 text-right w-[100px]">
                Orig. Amt
              </th>
              <th className="border-r border-gray-800 p-2 text-right w-[80px]">
                Disc
              </th>
              <th className="p-2 text-right w-[110px]">Amount</th>
            </tr>
          </thead>

          <tbody>
            {groups.map(([cat, catItems]) => {
              const catTotal = catItems.reduce((s, it) => s + n0(it.amount), 0);

              return (
                <React.Fragment key={cat}>
                  {/* Category Row */}
                  <tr className="border-b border-gray-800">
                    <td colSpan={9} className="p-2 font-semibold">
                      {cat}
                    </td>
                  </tr>

                  {/* Items */}
                  {catItems.map((it, idx) => (
                    <tr
                      key={`${cat}-${idx}`}
                      className="border-b border-gray-300"
                    >
                      <td className="border-r border-gray-300 p-2">
                        {it.serial}
                      </td>
                      <td className="border-r border-gray-300 p-2">
                        {it.item}
                      </td>
                      <td className="border-r border-gray-300 p-2">
                        {it.description}
                      </td>
                      <td className="border-r border-gray-300 p-2">
                        {it.site}
                      </td>
                      <td className="border-r border-gray-300 p-2">
                        {it.qty} {it.unit}
                      </td>
                      <td className="border-r border-gray-300 p-2 text-right">
                        {fmtRs(it.price)}
                      </td>
                      <td className="border-r border-gray-300 p-2 text-right">
                        {fmtRs(it.origAmt)}
                      </td>
                      <td className="border-r border-gray-300 p-2 text-right">
                        {fmtRs(it.disc)}
                      </td>
                      <td className="p-2 text-right">{fmtRs(it.amount)}</td>
                    </tr>
                  ))}

                  {/* Category Total */}
                  <tr className="border-t border-gray-800">
                    <td colSpan={8} className="p-2 font-semibold text-right">
                      Total {cat}
                    </td>
                    <td className="p-2 font-semibold text-right">
                      {fmtRs(catTotal)}
                    </td>
                  </tr>
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
