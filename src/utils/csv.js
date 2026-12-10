import { formatDisplayDate, todayISO } from "./format";

const COLUMNS = [
  ["Date", (r) => formatDisplayDate(r.date)],
  ["Time", (r) => r.time],
  ["Description", (r) => r.description],
  ["Qty", (r) => r.qty],
  ["IN/OUT", (r) => r.type],
  ["Tech Name", (r) => r.techName],
  ["Page No.", (r) => r.pageNo],
  ["Gatepass No.", (r) => r.gatepassNo],
  ["Invoice No.", (r) => r.invoiceNo],
  ["Location", (r) => r.location],
];

const escapeCell = (value) => {
  let text = value === undefined || value === null ? "" : String(value);
  // Stop spreadsheet apps from running cell text as a formula.
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export const downloadRecordsCsv = (records) => {
  const lines = [
    COLUMNS.map(([header]) => escapeCell(header)).join(","),
    ...records.map((record) => COLUMNS.map(([, get]) => escapeCell(get(record))).join(",")),
  ];

  // BOM so Excel opens the file as UTF-8.
  const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `material-register-${todayISO()}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
