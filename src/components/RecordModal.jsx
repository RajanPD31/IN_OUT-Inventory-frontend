import { useState } from "react";
import { Box, CalendarDays, CheckCircle2, Circle, Clock, Info, Loader2, MapPin, Save, X } from "lucide-react";

import Modal from "./Modal";
import { FIELD_LIMITS, toPayload, validateRecord } from "../utils/validation";
import { nowHHmm, todayISO } from "../utils/format";

const FIELD_INFO = [
  ["date", "Date", true],
  ["time", "Time", true],
  ["description", "Description", true],
  ["qty", "Qty", true],
  ["type", "IN/OUT", true],
  ["techName", "Tech Name", true],
  ["pageNo", "Page No.", true],
  ["location", "Location", true],
  ["gatepassNo", "Gatepass No.", false],
  ["invoiceNo", "Invoice No.", false],
];

const emptyForm = () => ({
  date: todayISO(),
  time: nowHHmm(),
  description: "",
  qty: "",
  type: "IN",
  techName: "",
  pageNo: "",
  gatepassNo: "",
  invoiceNo: "",
  location: "",
});

const fromRecord = (record) => ({
  date: record.date ?? "",
  time: record.time ?? "",
  description: record.description ?? "",
  qty: record.qty === undefined || record.qty === null ? "" : String(record.qty),
  type: record.type ?? "IN",
  techName: record.techName ?? "",
  pageNo: record.pageNo ?? "",
  gatepassNo: record.gatepassNo ?? "",
  invoiceNo: record.invoiceNo ?? "",
  location: record.location ?? "",
});

function Field({ id, label, required, error, className = "", children }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold text-slate-800">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

function IconInput({ icon: Icon, ...props }) {
  return (
    <div className="relative">
      <Icon className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-slate-600" />
      <input {...props} className={`${props.className} pl-11`} />
    </div>
  );
}

export default function RecordModal({ record, onClose, onSubmit }) {
  const isEdit = Boolean(record);
  const [form, setForm] = useState(() => (isEdit ? fromRecord(record) : emptyForm()));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const update = (key) => (event) => {
    const value = event.target.value;
    setForm((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const inputProps = (key, extra = {}) => ({
    id: `field-${key}`,
    value: form[key],
    onChange: update(key),
    disabled: saving,
    "aria-invalid": Boolean(errors[key]),
    "aria-describedby": errors[key] ? `field-${key}-error` : undefined,
    className: `input ${errors[key] ? "input-error" : ""}`,
    maxLength: FIELD_LIMITS[key],
    ...extra,
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validateRecord(form);
    setErrors(found);
    setFormError("");

    const firstInvalid = Object.keys(found)[0];
    if (firstInvalid) {
      document.getElementById(`field-${firstInvalid}`)?.focus();
      return;
    }

    setSaving(true);
    const result = await onSubmit(toPayload(form));
    // On success the parent closes the modal; only failures land here.
    if (result?.fieldErrors || result?.message) {
      setErrors(result.fieldErrors ?? {});
      setFormError(result.message ?? "");
      setSaving(false);
    }
  };

  const isFilled = (key) => String(form[key] ?? "").trim() !== "";

  return (
    <Modal onClose={onClose} busy={saving} labelledBy="record-modal-title" className="flex w-full max-w-6xl flex-col gap-5 lg:flex-row lg:items-start">
      <form onSubmit={handleSubmit} noValidate className="flex-1 overflow-hidden rounded-xl bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-navy-900 px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <Box className="size-8" strokeWidth={1.6} />
            <h2 id="record-modal-title" className="text-xl font-semibold sm:text-2xl">
              {isEdit ? "Edit Material Record" : "Add New Material Record"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded p-1 text-white/90 hover:bg-white/10 disabled:opacity-50"
            aria-label="Close"
          >
            <X className="size-6" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {formError && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-12 gap-x-5 gap-y-5">
            <Field id="field-date" label="Date" required error={errors.date} className="col-span-12 sm:col-span-6 md:col-span-3">
              <IconInput icon={CalendarDays} type="date" autoFocus {...inputProps("date")} />
            </Field>
            <Field id="field-time" label="Time" required error={errors.time} className="col-span-12 sm:col-span-6 md:col-span-3">
              <IconInput icon={Clock} type="time" {...inputProps("time")} />
            </Field>
            <Field id="field-description" label="Description" required error={errors.description} className="col-span-12 sm:col-span-8 md:col-span-4">
              <input type="text" placeholder="e.g. Bearing 6205" {...inputProps("description")} />
            </Field>
            <Field id="field-qty" label="Qty" required error={errors.qty} className="col-span-12 sm:col-span-4 md:col-span-2">
              <input type="number" inputMode="decimal" min="0" step="any" placeholder="0" {...inputProps("qty", { maxLength: undefined })} />
            </Field>

            <Field id="field-type" label="IN / OUT" required error={errors.type} className="col-span-12 sm:col-span-6 md:col-span-3">
              <select {...inputProps("type", { maxLength: undefined })}>
                <option value="IN">IN</option>
                <option value="OUT">OUT</option>
              </select>
            </Field>
            <Field id="field-techName" label="Tech Name" required error={errors.techName} className="col-span-12 sm:col-span-6 md:col-span-3">
              <input type="text" placeholder="Technician name" {...inputProps("techName")} />
            </Field>
            <Field id="field-pageNo" label="Page No." required error={errors.pageNo} className="col-span-12 sm:col-span-6 md:col-span-3">
              <input type="text" placeholder="e.g. 12" {...inputProps("pageNo")} />
            </Field>
            <Field id="field-gatepassNo" label="Gatepass No." error={errors.gatepassNo} className="col-span-12 sm:col-span-6 md:col-span-3">
              <input type="text" placeholder="Optional" {...inputProps("gatepassNo")} />
            </Field>

            <Field id="field-invoiceNo" label="Invoice No." error={errors.invoiceNo} className="col-span-12 sm:col-span-6 md:col-span-5">
              <input type="text" placeholder="Optional" {...inputProps("invoiceNo")} />
            </Field>
            <Field id="field-location" label="Location" required error={errors.location} className="col-span-12 sm:col-span-6 md:col-span-5">
              <IconInput icon={MapPin} type="text" placeholder="e.g. Main Store" {...inputProps("location")} />
            </Field>
          </div>

          <div className="flex justify-end gap-3 pt-1">
            <button type="button" className="btn-secondary min-w-28" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn-primary min-w-40" disabled={saving}>
              {saving ? <Loader2 className="size-5 animate-spin" /> : <Save className="size-5" />}
              {saving ? "Saving…" : isEdit ? "Update Record" : "Save Record"}
            </button>
          </div>
        </div>
      </form>

      <aside className="hidden w-60 shrink-0 rounded-xl border border-brand-100 bg-brand-50 p-5 shadow-lg lg:block">
        <h3 className="flex items-center gap-2 font-semibold text-navy-900">
          <Info className="size-5 fill-brand-600 text-white" />
          Field Information
        </h3>
        <ul className="mt-4 space-y-2.5 text-[15px]">
          {FIELD_INFO.map(([key, label, required]) => (
            <li key={key} className="flex items-center gap-2.5 text-slate-800">
              {required ? (
                isFilled(key) && !errors[key] ? (
                  <CheckCircle2 className="size-5 fill-emerald-600 text-white" />
                ) : (
                  <Circle className={`size-5 ${errors[key] ? "text-red-500" : "text-slate-400"}`} />
                )
              ) : (
                <Info className="size-5 fill-slate-400 text-white" />
              )}
              <span>
                {label} {required ? <span className="text-red-500">*</span> : <span className="text-slate-600">(Optional)</span>}
              </span>
            </li>
          ))}
        </ul>
      </aside>
    </Modal>
  );
}
