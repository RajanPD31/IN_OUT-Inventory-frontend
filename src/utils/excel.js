import { todayISO } from "./format";

// Builds a styled .xlsx workbook of register rows and downloads it.
// write-excel-file is loaded only when the user exports, so it does not
// add to the initial page load.

const NAVY = "#132650";
const BORDER = "#D0D7E2";
const ZEBRA = "#F5F8FC";

const COLUMNS = [
  { header: "Sr. No.", width: 8 },
  { header: "Date", width: 12 },
  { header: "Time", width: 8 },
  { header: "Description", width: 34 },
  { header: "Qty", width: 10 },
  { header: "IN/OUT", width: 9 },
  { header: "Tech Name", width: 20 },
  { header: "Page No.", width: 10 },
  { header: "Gatepass No.", width: 15 },
  { header: "Invoice No.", width: 15 },
  { header: "Location", width: 24 },
];

const border = { borderColor: BORDER, borderStyle: "thin" };

// "2026-12-10" -> Date at UTC midnight, which the library writes as exactly
// that calendar day (it converts via getTime(), i.e. UTC).
const toExcelDate = (isoDate) => {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};

const headerCell = (value) => ({
  value,
  fontWeight: "bold",
  textColor: "#FFFFFF",
  backgroundColor: NAVY,
  align: "center",
  alignVertical: "center",
  height: 22,
  ...border,
});

const recordRow = (record, index) => {
  const base = { ...border, alignVertical: "center", ...(index % 2 ? { backgroundColor: ZEBRA } : {}) };
  // Text format "@" keeps values such as page "03" exactly as typed.
  const text = (value, extra = {}) => ({ ...base, type: String, format: "@", value: value ?? "", ...extra });
  const isIn = record.type === "IN";

  return [
    { ...base, type: Number, value: index + 1, align: "center" },
    { ...base, type: Date, value: toExcelDate(record.date), format: "dd-mm-yyyy", align: "center" },
    text(record.time, { align: "center" }),
    text(record.description),
    { ...base, type: Number, value: record.qty, align: "right" },
    text(record.type, {
      align: "center",
      fontWeight: "bold",
      textColor: isIn ? "#15803D" : "#DC2626",
      backgroundColor: isIn ? "#E8F5EE" : "#FDECEC",
    }),
    text(record.techName),
    text(record.pageNo, { align: "center" }),
    text(record.gatepassNo),
    text(record.invoiceNo),
    text(record.location),
  ];
};

const describeFilters = ({ type, from, to, search }) => {
  const parts = [];
  if (type && type !== "ALL") parts.push(`Type: ${type}`);
  if (from) parts.push(`From: ${from.split("-").reverse().join("-")}`);
  if (to) parts.push(`To: ${to.split("-").reverse().join("-")}`);
  if (search) parts.push(`Search: "${search}"`);
  return parts.length ? parts.join(" · ") : "None (all records)";
};

const summarySheet = (records, filters) => {
  const sum = (type) => records.filter((r) => r.type === type).reduce((total, r) => total + r.qty, 0);
  const count = (type) => records.filter((r) => r.type === type).length;

  const label = (value) => ({ value, fontWeight: "bold", backgroundColor: "#EEF2F8", ...border });
  const val = (value, extra = {}) => ({ value, ...border, ...extra });

  return [
    [{ value: "Material IN / OUT Register — Export Summary", fontWeight: "bold", fontSize: 14, textColor: NAVY, columnSpan: 2, height: 26 }, null],
    [null, null],
    [label("Exported on"), val(new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }))],
    [label("Filters applied"), val(describeFilters(filters))],
    [label("Total records"), val(records.length, { type: Number, align: "left" })],
    [label("IN entries"), val(count("IN"), { type: Number, align: "left", textColor: "#15803D" })],
    [label("OUT entries"), val(count("OUT"), { type: Number, align: "left", textColor: "#DC2626" })],
    [label("Total IN qty"), val(sum("IN"), { type: Number, align: "left", textColor: "#15803D", fontWeight: "bold" })],
    [label("Total OUT qty"), val(sum("OUT"), { type: Number, align: "left", textColor: "#DC2626", fontWeight: "bold" })],
  ];
};

export const downloadRecordsXlsx = async (records, filters = {}) => {
  const { default: writeExcelFile } = await import("write-excel-file/browser");

  const registerData = [COLUMNS.map((c) => headerCell(c.header)), ...records.map(recordRow)];

  await writeExcelFile(
    [
      {
        sheet: "Material Register",
        data: registerData,
        columns: COLUMNS.map(({ width }) => ({ width })),
        stickyRowsCount: 1,
        orientation: "landscape",
      },
      {
        sheet: "Summary",
        data: summarySheet(records, filters),
        columns: [{ width: 20 }, { width: 48 }],
      },
    ],
    { fontFamily: "Calibri", fontSize: 11 }
  ).toFile(`material-register-${todayISO()}.xlsx`);
};
