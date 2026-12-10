import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import Toolbar from "../components/Toolbar";
import SpreadsheetGrid from "../components/SpreadsheetGrid";
import StatCards from "../components/StatCards";
import Pagination from "../components/Pagination";
import RecordModal from "../components/RecordModal";
import ConfirmDeleteDialog from "../components/ConfirmDialog";
import { DEFAULT_FILTERS, countActiveFilters } from "../utils/filters";
import useAuth from "../hooks/useAuth";
import useMaterials from "../hooks/useMaterials";
import useStats from "../hooks/useStats";
import { createMaterial, deleteMaterial, fetchAllMaterials, updateMaterial } from "../api/materials";
import { getErrorMessage, getFieldErrors } from "../api/client";
import { downloadRecordsXlsx } from "../utils/excel";

const SEARCH_DELAY_MS = 350;
const PAGE_SIZE = 10;

export default function DashboardPage() {
  const navigate = useNavigate();
  const { isAdmin, signOut } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState({ page: 1, limit: PAGE_SIZE, search: "", ...DEFAULT_FILTERS });
  const [editing, setEditing] = useState(null); // null | "new" | record
  const [deleting, setDeleting] = useState(null);
  const [exporting, setExporting] = useState(false);

  const [statsVersion, setStatsVersion] = useState(0);

  const { records, pagination, loading, error, reload: reloadRecords } = useMaterials(query);
  const { stats, loading: statsLoading } = useStats(statsVersion);

  // After any write, refresh both the current page and the summary cards.
  const reload = useCallback(() => {
    reloadRecords();
    setStatsVersion((v) => v + 1);
  }, [reloadRecords]);

  const selectType = (type) => setQuery((q) => (q.type === type ? q : { ...q, type, page: 1 }));

  // Debounce typing into the search box.
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery((q) => (q.search === searchInput.trim() ? q : { ...q, search: searchInput.trim(), page: 1 }));
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Close any open editor if the admin session ends.
  const canEdit = isAdmin;
  const activeEditor = canEdit ? editing : null;
  const activeDelete = canEdit ? deleting : null;

  const filters = { type: query.type, from: query.from, to: query.to, sortBy: query.sortBy, order: query.order };
  const hasFilters = Boolean(query.search) || countActiveFilters(filters) > 0;

  const handleSort = (sortBy) =>
    setQuery((q) => ({
      ...q,
      sortBy,
      order: q.sortBy === sortBy && q.order === "desc" ? "asc" : "desc",
      page: 1,
    }));

  const handleSave = async (payload) => {
    try {
      if (editing === "new") {
        await createMaterial(payload);
        toast.success(`${payload.type} record added`);
        // Show the new row: newest first, first page.
        setQuery((q) => ({ ...q, page: 1 }));
      } else {
        await updateMaterial(editing.id, payload);
        toast.success("Record updated");
      }
      setEditing(null);
      reload();
      return null;
    } catch (err) {
      if (err.response?.status === 401) return null; // session-expired handler takes over
      if (err.response?.status === 404) {
        toast.error("This record no longer exists");
        setEditing(null);
        reload();
        return null;
      }
      return { fieldErrors: getFieldErrors(err), message: getErrorMessage(err, "Could not save the record") };
    }
  };

  const handleDelete = async () => {
    try {
      await deleteMaterial(deleting.id);
      toast.success("Record deleted");
    } catch (err) {
      if (err.response?.status === 401) return false;
      if (err.response?.status !== 404) {
        toast.error(getErrorMessage(err, "Could not delete the record"));
        return false;
      }
    }
    setDeleting(null);
    // Step back a page if this was the last row on it.
    if (records.length === 1 && query.page > 1) {
      setQuery((q) => ({ ...q, page: q.page - 1 }));
      setStatsVersion((v) => v + 1);
    } else reload();
    return true;
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const { search, type, from, to, sortBy, order } = query;
      const rows = await fetchAllMaterials({ search, type, from, to, sortBy, order });
      if (rows.length === 0) toast("No records to export");
      else {
        await downloadRecordsXlsx(rows, { search, type, from, to });
        toast.success(`Exported ${rows.length} record${rows.length === 1 ? "" : "s"}`);
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Export failed"));
    } finally {
      setExporting(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    toast.success(isAdmin ? "Logged out" : "Signed out");
    navigate("/login", { replace: true });
  };

  const goToAdminLogin = async () => {
    await signOut();
    navigate("/admin/login");
  };

  const closeEditor = useCallback(() => setEditing(null), []);
  const closeDelete = useCallback(() => setDeleting(null), []);

  return (
    <div className="flex h-full">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        isAdmin={isAdmin}
        onLogout={handleLogout}
        onAdminLogin={goToAdminLogin}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        <Header onMenu={() => setSidebarOpen(true)} isAdmin={isAdmin} />

        <main className="flex-1 space-y-5 px-4 pb-6 sm:px-6">
          <StatCards stats={stats} loading={statsLoading} activeType={query.type} onSelectType={selectType} />

          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <Toolbar
              isAdmin={isAdmin}
              search={searchInput}
              onSearch={setSearchInput}
              filters={filters}
              onFilters={(next) => setQuery((q) => ({ ...q, ...next, page: 1 }))}
              onAdd={() => setEditing("new")}
              onExport={handleExport}
              exporting={exporting}
            />

            <SpreadsheetGrid
              records={records}
              loading={loading}
              error={error}
              isAdmin={isAdmin}
              startIndex={(query.page - 1) * query.limit}
              sort={{ sortBy: query.sortBy, order: query.order }}
              onSort={handleSort}
              onEdit={setEditing}
              onDelete={setDeleting}
              onRetry={reloadRecords}
              hasFilters={hasFilters}
              activeType={query.type}
              onSelectType={selectType}
              total={pagination?.total}
              onAdd={() => setEditing("new")}
            />

            {pagination && (
              <div>
                <Pagination
                  pagination={pagination}
                  onPage={(page) => setQuery((q) => ({ ...q, page }))}
                />
              </div>
            )}
          </section>
        </main>
      </div>

      {activeEditor && (
        <RecordModal
          key={activeEditor === "new" ? "new" : activeEditor.id}
          record={activeEditor === "new" ? null : activeEditor}
          onClose={closeEditor}
          onSubmit={handleSave}
        />
      )}

      {activeDelete && <ConfirmDeleteDialog record={activeDelete} onCancel={closeDelete} onConfirm={handleDelete} />}
    </div>
  );
}
