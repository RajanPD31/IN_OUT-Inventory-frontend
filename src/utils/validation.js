// Mirrors the backend rules so most mistakes are caught before a request.
export const FIELD_LIMITS = {
  description: 500,
  techName: 120,
  pageNo: 50,
  gatepassNo: 80,
  invoiceNo: 80,
  location: 160,
};

export const MAX_QTY = 1_000_000_000;

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const QTY_PATTERN = /^\d+(\.\d+)?$/;

const required = [
  ["description", "Description"],
  ["techName", "Tech Name"],
  ["pageNo", "Page No."],
  ["location", "Location"],
];

const optional = [
  ["gatepassNo", "Gatepass No."],
  ["invoiceNo", "Invoice No."],
];

export const validateRecord = (form) => {
  const errors = {};

  if (!form.date) errors.date = "Date is required";
  else if (!DATE_PATTERN.test(form.date)) errors.date = "Enter a valid date";

  if (!form.time) errors.time = "Time is required";
  else if (!TIME_PATTERN.test(form.time)) errors.time = "Enter a valid time";

  const qty = String(form.qty ?? "").trim();
  if (!qty) errors.qty = "Qty is required";
  else if (!QTY_PATTERN.test(qty) || Number(qty) <= 0) errors.qty = "Qty must be greater than zero";
  else if (Number(qty) > MAX_QTY) errors.qty = `Qty must be at most ${MAX_QTY}`;

  if (form.type !== "IN" && form.type !== "OUT") errors.type = "Select IN or OUT";

  for (const [key, label] of required) {
    const value = form[key].trim();
    if (!value) errors[key] = `${label} is required`;
    else if (value.length > FIELD_LIMITS[key]) errors[key] = `${label} must be at most ${FIELD_LIMITS[key]} characters`;
  }

  for (const [key, label] of optional) {
    if (form[key].trim().length > FIELD_LIMITS[key]) {
      errors[key] = `${label} must be at most ${FIELD_LIMITS[key]} characters`;
    }
  }

  return errors;
};

export const toPayload = (form) => ({
  date: form.date,
  time: form.time,
  description: form.description.trim(),
  qty: Number(String(form.qty).trim()),
  type: form.type,
  techName: form.techName.trim(),
  pageNo: form.pageNo.trim(),
  gatepassNo: form.gatepassNo.trim(),
  invoiceNo: form.invoiceNo.trim(),
  location: form.location.trim(),
});
