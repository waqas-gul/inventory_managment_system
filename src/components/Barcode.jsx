import React, { useEffect, useRef } from "react";
import JsBarcode from "jsbarcode";

export default function Barcode({ value }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    try {
      JsBarcode(ref.current, value || "", {
        displayValue: false,
        margin: 0,
        height: 50,
      });
    } catch {
      // ignore
    }
  }, [value]);

  return <svg ref={ref} className="w-full h-[60px]" />;
}
