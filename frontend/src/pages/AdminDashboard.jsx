import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import api from "../api/client";
import StatusBadge from "../components/StatusBadge";

const STATUS_OPTIONS = [
  "Pending",
  "Picked Up",
  "In Transit",
  "Out for Delivery",
  "Delivered",
];

function formatCurrency(amount) {
  return `₦${Number(amount).toLocaleString("en-NG")}`;
}

export default function AdminDashboard() {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Update status modal/inline state
  const [editingId, setEditingId] = useState(null);
  const [newStatus, setNewStatus] = useState("In Transit");
  const [location, setLocation] = useState("");
  const [note, setNote] = useState("");
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  async function fetchAllShipments() {
    setLoading(true);
    try {
      const { data } = await api.get("/shipments");
      setShipments(data);
    } catch (err) {
      setError("Failed to load shipments.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAllShipments();
  }, []);

  function openUpdatePanel(shipment) {
    setEditingId(shipment.id);
    setNewStatus(shipment.status);
    setLocation("");
    setNote("");
    setError("");
  }

  async function handleUpdateStatus(e, shipmentId) {
    e.preventDefault();
    setUpdating(true);
    setError("");

    try {
      const { data: updated } = await api.put(
        `/shipments/${shipmentId}/status`,
        {
          status: newStatus,
          location,
          note,
        }
      );

      setShipments((prev) =>
        prev.map((item) => (item.id === shipmentId ? updated : item))
      );
      setEditingId(null);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update shipment status."
      );
    } finally {
      setUpdating(false);
    }
  }

  const filteredShipments = shipments.filter((s) => {
    const matchesSearch = s.trackingCode
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());
    const matchesStatus =
      statusFilter === "All" || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalCount = shipments.length;
  const pendingCount = shipments.filter((s) => s.status === "Pending").length;
  const inTransitCount = shipments.filter(
    (s) => s.status === "In Transit"
  ).length;
  const deliveredCount = shipments.filter(
    (s) => s.status === "Delivered"
  ).length;

  return (
    <main className="mx-auto max-w-[1120px] px-4 py-12 sm:px-6">
      <div className="border-b border-border pb-6">
        <p className="font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
          Admin Console
        </p>
        <h1 className="mt-2 font-heading text-[32px] font-bold text-text">
          Dispatch Operations
        </h1>
      </div>

      {/* Summary Stats */}
      <section className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Total Shipments", value: totalCount },
          { label: "Pending", value: pendingCount },
          { label: "In Transit", value: inTransitCount },
          { label: "Delivered", value: deliveredCount },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-[2px] border border-border bg-surface p-4"
          >
            <p className="font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
              {stat.label}
            </p>
            <p className="mt-2 font-mono text-[28px] font-medium text-text">
              {stat.value}
            </p>
          </div>
        ))}
      </section>

      {/* Search & Filter */}
      <section className="mt-8 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by tracking code (e.g. HRM-...)"
            className="w-full rounded-[2px] border border-border bg-surface py-2.5 pl-9 pr-3 font-mono text-[14px] text-text"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="rounded-[2px] border border-border bg-surface px-3 py-2.5 text-[14px] text-text"
        >
          <option value="All">All Statuses</option>
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </section>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-[2px] border border-error bg-surface p-3 text-[14px] text-error"
        >
          {error}
        </div>
      )}

      {/* Shipments List */}
      <section className="mt-6 space-y-4">
        {loading ? (
          <p className="text-[14px] text-muted">Loading all shipments...</p>
        ) : filteredShipments.length === 0 ? (
          <div className="rounded-[2px] border border-border bg-surface p-6 text-[14px] text-muted">
            No shipments match the current filter.
          </div>
        ) : (
          filteredShipments.map((s) => (
            <div
              key={s.id}
              className="rounded-[2px] border border-border bg-surface p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[16px] font-medium text-text">
                      {s.trackingCode}
                    </span>
                    <StatusBadge status={s.status} />
                  </div>
                  <p className="mt-2 text-[14px] text-text">
                    {s.senderName} &rarr; {s.receiverName}
                  </p>
                  <p className="text-[13px] text-muted">
                    {s.pickupAddress} &rarr; {s.deliveryAddress} &bull;{" "}
                    <span className="font-mono">{s.weightKg} kg</span> &bull;{" "}
                    <span className="font-mono">{formatCurrency(s.price)}</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    editingId === s.id
                      ? setEditingId(null)
                      : openUpdatePanel(s)
                  }
                  className="rounded-[2px] border border-border bg-transparent px-4 py-2 text-[13px] font-medium text-text transition-colors duration-150 hover:border-accent"
                >
                  {editingId === s.id ? "Cancel" : "Update Status"}
                </button>
              </div>

              {editingId === s.id && (
                <form
                  onSubmit={(e) => handleUpdateStatus(e, s.id)}
                  className="mt-5 grid grid-cols-1 gap-4 border-t border-border pt-5 sm:grid-cols-12 sm:items-end"
                >
                  <div className="sm:col-span-3">
                    <label className="block font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
                      New Status
                    </label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="mt-1 w-full rounded-[2px] border border-border bg-bg px-3 py-2 text-[14px] text-text"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-4">
                    <label className="block font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
                      Current Location
                    </label>
                    <input
                      type="text"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Lagos Central Hub"
                      className="mt-1 w-full rounded-[2px] border border-border bg-bg px-3 py-2 text-[14px] text-text"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
                      Note (Optional)
                    </label>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Departed sorting facility"
                      className="mt-1 w-full rounded-[2px] border border-border bg-bg px-3 py-2 text-[14px] text-text"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      disabled={updating}
                      className="w-full rounded-[2px] bg-accent py-2 text-[14px] font-medium text-on-accent transition-opacity duration-150 hover:opacity-90 disabled:opacity-50"
                    >
                      {updating ? "Saving..." : "Save"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          ))
        )}
      </section>
    </main>
  );
}
