# Google Apps Script Fixes Needed

Replace these functions in your Google Apps Script:

## 1. Fix rowToObj_ function
```javascript
function rowToObj_(headers, row) {
  const obj = {};
  headers.forEach((h, i) => {
    // Ensure header is a string and trimmed
    const headerStr = String(h || "").trim();
    if (headerStr) {
      obj[headerStr] = row[i];
    }
  });
  return obj;
}
```

## 2. Fix getInvoice_ function
```javascript
function getInvoice_(invoiceNo) {
  const ss = SpreadsheetApp.getActive();
  const invSh = ss.getSheetByName(SHEET_INVOICES);
  const itemSh = ss.getSheetByName(SHEET_ITEMS);

  invoiceNo = String(invoiceNo || "").trim();
  Logger.log("getInvoice_ called with invoiceNo: " + invoiceNo);
  
  if (!invoiceNo) throw new Error("invoiceNo is required");

  const invData = invSh.getDataRange().getValues();
  Logger.log("Headers: " + JSON.stringify(invData[0]));
  Logger.log("All invoices: " + JSON.stringify(invData.slice(1).map(r => r[0])));
  
  const invHeaders = invData[0];
  
  let invRowData = null;
  for (let i = 1; i < invData.length; i++) {
    if (String(invData[i][0]).trim() === invoiceNo) {
      invRowData = invData[i];
      Logger.log("Found invoice at row " + (i + 1));
      Logger.log("Row data: " + JSON.stringify(invRowData));
      break;
    }
  }
  
  if (!invRowData) {
    throw new Error("Invoice not found: " + invoiceNo);
  }

  const invoice = rowToObj_(invHeaders, invRowData);
  Logger.log("Converted invoice object: " + JSON.stringify(invoice));

  const itemData = itemSh.getDataRange().getValues();
  const itemHeaders = itemData[0];
  const items = itemData
    .slice(1)
    .filter(r => String(r[0]).trim() === invoiceNo)
    .map(r => rowToObj_(itemHeaders, r));

  Logger.log("Items: " + JSON.stringify(items));
  return { ok: true, invoice, items };
}
```

## 3. Check your Sheet Headers
Run this to see what your actual headers are:
```javascript
function debugHeaders() {
  const invSh = SpreadsheetApp.getActive().getSheetByName(SHEET_INVOICES);
  const itemSh = SpreadsheetApp.getActive().getSheetByName(SHEET_ITEMS);
  
  Logger.log("=== INVOICE HEADERS ===");
  const invHeaders = invSh.getRange(1, 1, 1, invSh.getLastColumn()).getValues()[0];
  invHeaders.forEach((h, i) => {
    Logger.log(i + ": '" + h + "' (type: " + typeof h + ")");
  });
  
  Logger.log("\n=== ITEM HEADERS ===");
  const itemHeaders = itemSh.getRange(1, 1, 1, itemSh.getLastColumn()).getValues()[0];
  itemHeaders.forEach((h, i) => {
    Logger.log(i + ": '" + h + "' (type: " + typeof h + ")");
  });
}
```

Then run `debugHeaders()` and share the output.
