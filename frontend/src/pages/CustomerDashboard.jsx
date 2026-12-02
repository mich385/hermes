import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Copy, Check, ChevronDown, ChevronUp, Plus } from "lucide-react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";

const INITIAL_FORM = {
  senderName: "",
  senderPhone: "",
  pickupAddress: "",
  receiverName: "",
  receiverPhone: "",
  deliveryAddress: "",
  description: "",
  weightKg: "1",
};

function formatCurrency(amount) {
  return `₦${Number(amount).toLocaleString("en-NG")}`;
}

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [form, setForm] = useState(INITIAL_FORM);
  const [shipments, setShipments] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [copiedCode, setCopiedCode] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  const parsedWeight = Number(form.weightKg);
  const livePrice =
    !Number.isNaN(parsedWeight) && parsedWeight > 0
      ? 1500 + parsedWeight * 500
      : 1500;

  async function fetchShipments() {
    setLoadingList(true);
    try {
      const { data } = await api.get("/shipments");
      setShipments(data);
    } catch (err) {
      setError("Failed to load your shipments.");
    } finally {
      setLoadingList(false);
    }
  }

  useEffect(() => {
    fetchShipments();
  }, []);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleBookSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccessMsg("");

    try {
      const { data } = await api.post("/shipments", {
        ...form,
        weightKg: Number(form.weightKg),
      });
      setShipments((prev) => [data, ...prev]);
      setForm(INITIAL_FORM);
      setSuccessMsg(`Shipment booked. Tracking code: ${data.trackingCode}`);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not book shipment. Check inputs."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleCopy(code) {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(""), 2000);
  }

  return (
    <main className="mx-auto max-w-[1120px] px-4 py-12 sm:px-6">
      <div className="border-b border-border pb-6">
        <p className="font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
          Customer Portal
        </p>
        <h1 className="mt-2 font-heading text-[32px] font-bold text-text">
          {user?.name}&rsquo;s Shipments
        </h1>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        {/* Book a Shipment Form */}
        <section className="rounded-[2px] border border-border bg-surface p-6 lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-border pb-4">
            <Plus size={18} className="text-text" />
            <h2 className="font-heading text-[20px] font-semibold text-text">
              Book a Shipment
            </h2>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-[2px] border border-error bg-bg p-3 text-[14px] text-error"
            >
              {error}
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="mt-4 rounded-[2px] border border-success bg-bg p-3 text-[14px] text-success"
            >
              {successMsg}
            </div>
          )}

          <form onSubmit={handleBookSubmit} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
                  Sender Name
                </label>
                <input
                  name="senderName"
                  required
                  value={form.senderName}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-[2px] border border-border bg-bg px-3 py-2 text-[14px] text-text"
                />
              </div>
              <div>
                <label className="block font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
                  Sender Phone
                </label>
                <input
                  name="senderPhone"
                  required
                  value={form.senderPhone}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-[2px] border border-border bg-bg px-3 py-2 text-[14px] text-text"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
                Pickup Address
              </label>
              <input
                name="pickupAddress"
                required
                value={form.pickupAddress}
                onChange={handleChange}
                className="mt-1 w-full rounded-[2px] border border-border bg-bg px-3 py-2 text-[14px] text-text"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
                  Receiver Name
                </label>
                <input
                  name="receiverName"
                  required
                  value={form.receiverName}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-[2px] border border-border bg-bg px-3 py-2 text-[14px] text-text"
                />
              </div>
              <div>
                <label className="block font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
                  Receiver Phone
                </label>
                <input
                  name="receiverPhone"
                  required
                  value={form.receiverPhone}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-[2px] border border-border bg-bg px-3 py-2 text-[14px] text-text"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
                Delivery Address
              </label>
              <input
                name="deliveryAddress"
                required
                value={form.deliveryAddress}
                onChange={handleChange}
                className="mt-1 w-full rounded-[2px] border border-border bg-bg px-3 py-2 text-[14px] text-text"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="block font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
                  Parcel Description
                </label>
                <input
                  name="description"
                  required
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Electronics, documents..."
                  className="mt-1 w-full rounded-[2px] border border-border bg-bg px-3 py-2 text-[14px] text-text"
                />
              </div>
              <div>
                <label className="block font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
                  Weight (kg)
                </label>
                <input
                  name="weightKg"
                  type="number"
                  min="0.1"
                  step="0.1"
                  required
                  value={form.weightKg}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-[2px] border border-border bg-bg px-3 py-2 font-mono text-[14px] text-text"
                />
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-border pt-4">
              <div>
                <p className="font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
                  Total Price
                </p>
                <p className="font-mono text-[20px] font-medium text-text">
                  {formatCurrency(livePrice)}
                </p>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-[2px] bg-accent px-5 py-2.5 text-[14px] font-medium text-on-accent transition-opacity duration-150 hover:opacity-90 disabled:opacity-50"
              >
                {submitting ? "Booking..." : "Book Shipment"}
              </button>
            </div>
          </form>
        </section>

        {/* My Shipments List */}
        <section className="lg:col-span-7">
          <h2 className="font-heading text-[20px] font-semibold text-text">
            My Shipments
          </h2>

          {loadingList ? (
            <p className="mt-4 text-[14px] text-muted">Loading shipments...</p>
          ) : shipments.length === 0 ? (
            <div className="mt-4 rounded-[2px] border border-border bg-surface p-6 text-[14px] text-muted">
              You have not booked any shipments yet.
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {shipments.map((s) => {
                const isExpanded = expandedId === s.id;
                return (
                  <div
                    key={s.id}
                    className="rounded-[2px] border border-border bg-surface p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/track/${s.trackingCode}`}
                          className="font-mono text-[16px] font-medium text-text underline underline-offset-4"
                        >
                          {s.trackingCode}
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleCopy(s.trackingCode)}
                          title="Copy tracking code"
                          className="rounded-[2px] border border-border p-1 text-muted hover:border-accent hover:text-text"
                        >
                          {copiedCode === s.trackingCode ? (
                            <Check size={14} className="text-success" />
                          ) : (
                            <Copy size={14} />
                          )}
                        </button>
                      </div>
                      <StatusBadge status={s.status} />
                    </div>

                    <p className="mt-3 text-[14px] text-text">
                      <span className="text-muted">Route:</span>{" "}
                      {s.pickupAddress} &rarr; {s.deliveryAddress}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-3 text-[14px]">
                      <div className="flex gap-6 font-mono text-[13px] text-muted">
                        <span>{s.weightKg} kg</span>
                        <span className="text-text">
                          {formatCurrency(s.price)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : s.id)
                        }
                        className="flex items-center gap-1 text-[13px] font-medium text-text underline underline-offset-4"
                      >
                        {isExpanded ? (
                          <>
                            Hide History <ChevronUp size={14} />
                          </>
                        ) : (
                          <>
                            Tracking History ({s.logs?.length || 0}){" "}
                            <ChevronDown size={14} />
                          </>
                        )}
                      </button>
                    </div>

                    {isExpanded && s.logs && (
                      <ol className="mt-4 space-y-3 border-t border-border pt-4">
                        {s.logs.map((log) => (
                          <li
                            key={log.id}
                            className="flex flex-wrap items-baseline justify-between gap-2 text-[13px]"
                          >
                            <div>
                              <span className="font-mono font-medium text-text">
                                {log.status}
                              </span>{" "}
                              <span className="text-muted">
                                — {log.location}
                              </span>
                              {log.note && (
                                <p className="text-muted">{log.note}</p>
                              )}
                            </div>
                            <span className="font-mono text-[12px] text-muted">
                              {new Date(log.createdAt).toLocaleString("en-NG", {
                                dateStyle: "short",
                                timeStyle: "short",
                              })}
                            </span>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
