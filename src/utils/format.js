const pad = (value) => String(value).padStart(2, "0");

// "2026-12-10" -> "10-12-2026"
export const formatDisplayDate = (isoDate) => {
  if (!isoDate) return "-";
  const [year, month, day] = isoDate.split("-");
  return `${day}-${month}-${year}`;
};

// Local calendar date as YYYY-MM-DD (not UTC, so it never shows yesterday).
export const todayISO = () => {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

export const nowHHmm = () => {
  const now = new Date();
  return `${pad(now.getHours())}:${pad(now.getMinutes())}`;
};

export const formatQty = (qty) =>
  typeof qty === "number" ? qty.toLocaleString("en-IN", { maximumFractionDigits: 3 }) : qty;

export const orDash = (value) => (value === undefined || value === null || value === "" ? "-" : value);
