import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Search,
  Calculator,
  MapPin,
  Clock,
  Package,
  ArrowRight,
} from "lucide-react";
import api from "../api/client";
import StatusBadge from "../components/StatusBadge";

function formatCurrency(amount) {
  return `₦${Number(amount).toLocaleString("en-NG")}`;
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function HomePage() {
  const { code: urlCode } = useParams();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("track"); // "track" | "rate"
  const [trackingInput, setTrackingInput] = useState(urlCode || "");
  const [shipment, setShipment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Rate calculator state
  const [calcWeight, setCalcWeight] = useState("2.5");
  const parsedWeight = Number(calcWeight);
  const estimatedPrice =
    !Number.isNaN(parsedWeight) && parsedWeight > 0
      ? 1500 + parsedWeight * 500
      : 1500;

  async function fetchTracking(codeToFetch) {
    const trimmed = codeToFetch.trim();
    if (!trimmed) return;

    setLoading(true);
    setError("");
    setShipment(null);

    try {
      const { data } = await api.get(
        `/shipments/track/${encodeURIComponent(trimmed)}`
      );
      setShipment(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `No shipment found for tracking code "${trimmed}".`
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (urlCode) {
      setActiveTab("track");
      setTrackingInput(urlCode);
      fetchTracking(urlCode);
    }
  }, [urlCode]);

  function handleTrackSubmit(e) {
    e.preventDefault();
    const trimmed = trackingInput.trim();
    if (!trimmed) return;
    navigate(`/track/${encodeURIComponent(trimmed)}`);
  }

  useEffect(() => {
    const elements = document.querySelectorAll("[data-scroll-reveal]");

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18 }
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [shipment, error]);

  return (
    <main>
      {/* FedEx-style Top Command Band: Headline + Tabbed Track / Rate Utility */}
      <section
        className="hero-background relative isolate flex min-h-[520px] items-center border-b border-border bg-cover bg-center sm:min-h-[600px] lg:min-h-[680px]"
        style={{ backgroundImage: "url('/hero-courier.jpg')" }}
      >
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(0,0,0,.78)_0%,rgba(0,0,0,.58)_48%,rgba(0,0,0,.18)_100%)]" />
        <div className="mx-auto w-full max-w-[1120px] px-4 sm:px-6">
          <div className="max-w-[680px]">
            <p className="hero-kicker font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-white/75">
              Hermes Dispatch &bull; Regional Courier Network
            </p>
            <h1 className="hero-title mt-2 font-heading text-[40px] font-bold leading-[1.08] tracking-[-0.02em] text-white sm:text-[52px]">
              Ship, track, and manage every parcel.
            </h1>
          </div>
        </div>
      </section>

      {/* Parcel Tools */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-[1120px] px-4 py-8 sm:px-6">
          <div className="rounded-[2px] border border-border bg-bg p-4 sm:p-5">
            <div className="flex border-b border-border">
              <button
                type="button"
                onClick={() => setActiveTab("track")}
                className={`flex items-center gap-2 border-b-2 pb-3 pr-6 font-mono text-[12px] font-medium uppercase tracking-[0.06em] transition-all duration-200 ${
                  activeTab === "track"
                    ? "border-accent text-text"
                    : "border-transparent text-muted hover:text-text"
                }`}
              >
                <Search size={14} />
                Track a Parcel
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("rate")}
                className={`flex items-center gap-2 border-b-2 px-6 pb-3 font-mono text-[12px] font-medium uppercase tracking-[0.06em] transition-all duration-200 ${
                  activeTab === "rate"
                    ? "border-accent text-text"
                    : "border-transparent text-muted hover:text-text"
                }`}
              >
                <Calculator size={14} />
                Rate &amp; Transit
              </button>
            </div>

            {activeTab === "track" ? (
              <form
                key="track-tool"
                onSubmit={handleTrackSubmit}
                className="parcel-tool-panel mt-4 flex flex-col gap-3 sm:flex-row sm:items-stretch"
              >
                <input
                  type="text"
                  value={trackingInput}
                  onChange={(e) => setTrackingInput(e.target.value)}
                  placeholder="Tracking ID (e.g. HRM-A1B2C3)"
                  aria-label="Tracking code"
                  className="flex-1 rounded-[2px] border border-border bg-surface px-4 py-3 font-mono text-[14px] text-text placeholder:text-muted"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-[2px] bg-accent px-7 py-3 text-[14px] font-medium text-on-accent transition-opacity duration-150 hover:opacity-90 disabled:opacity-50"
                >
                  {loading ? "Tracking..." : "Track"}
                </button>
              </form>
            ) : (
              <div
                key="rate-tool"
                className="parcel-tool-panel mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end"
              >
                <div className="sm:col-span-6">
                  <label
                    htmlFor="calc-weight"
                    className="block font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-muted"
                  >
                    Parcel Weight (kg)
                  </label>
                  <input
                    id="calc-weight"
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={calcWeight}
                    onChange={(e) => setCalcWeight(e.target.value)}
                    className="mt-1.5 w-full rounded-[2px] border border-border bg-surface px-3 py-2.5 font-mono text-[15px] text-text"
                  />
                </div>
                <div className="rounded-[2px] bg-accent px-4 py-2.5 text-on-accent sm:col-span-6">
                  <p className="font-mono text-[11px] uppercase tracking-[0.06em] opacity-80">
                    Estimated Rate (₦1,500 + ₦500/kg)
                  </p>
                  <p className="font-mono text-[22px] font-medium">
                    {formatCurrency(estimatedPrice)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Tracking Result Section (shown when searched or /track/:code) */}
      {(error || shipment) && (
        <section className="border-b border-border bg-bg py-12">
          <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
            {error && (
              <div
                role="alert"
                className="rounded-[2px] border border-error bg-surface p-4 text-[14px] text-error"
              >
                {error}
              </div>
            )}

            {shipment && (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                {/* Summary Card */}
                <div
                  data-scroll-reveal
                  className="tracking-card-left rounded-[2px] border border-border bg-surface p-6 lg:col-span-5"
                >
                  <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
                    <div>
                      <p className="font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
                        Tracking Code
                      </p>
                      <h2 className="mt-1 font-mono text-[20px] font-medium text-text">
                        {shipment.trackingCode}
                      </h2>
                    </div>
                    <StatusBadge status={shipment.status} />
                  </div>

                  <dl className="mt-4 space-y-4 text-[14px]">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <dt className="font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
                          Sender
                        </dt>
                        <dd className="mt-1 font-medium text-text">
                          {shipment.senderName}
                        </dd>
                        <dd className="text-muted">{shipment.senderPhone}</dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
                          Receiver
                        </dt>
                        <dd className="mt-1 font-medium text-text">
                          {shipment.receiverName}
                        </dd>
                        <dd className="text-muted">{shipment.receiverPhone}</dd>
                      </div>
                    </div>

                    <div>
                      <dt className="font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
                        Pickup Address
                      </dt>
                      <dd className="mt-1 text-text">
                        {shipment.pickupAddress}
                      </dd>
                    </div>

                    <div>
                      <dt className="font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
                        Delivery Address
                      </dt>
                      <dd className="mt-1 text-text">
                        {shipment.deliveryAddress}
                      </dd>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-t border-border pt-4">
                      <div>
                        <dt className="font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
                          Weight
                        </dt>
                        <dd className="mt-1 font-mono text-[16px] text-text">
                          {shipment.weightKg} kg
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
                          Price
                        </dt>
                        <dd className="mt-1 font-mono text-[16px] font-medium text-text">
                          {formatCurrency(shipment.price)}
                        </dd>
                      </div>
                    </div>
                  </dl>
                </div>

                {/* Vertical Timeline */}
                <div
                  data-scroll-reveal
                  className="tracking-card-right rounded-[2px] border border-border bg-surface p-6 lg:col-span-7"
                >
                  <div className="flex items-center gap-2 border-b border-border pb-4">
                    <Package size={18} className="text-text" />
                    <h3 className="font-heading text-[20px] font-semibold text-text">
                      Tracking History
                    </h3>
                  </div>

                  {shipment.logs && shipment.logs.length > 0 ? (
                    <ol className="mt-6 space-y-6 border-l border-border pl-6">
                      {shipment.logs.map((log, index) => (
                        <li key={log.id} className="relative">
                          <span
                            className={`absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-[2px] border ${
                              index === 0
                                ? "border-accent bg-accent"
                                : "border-border bg-surface"
                            }`}
                          />
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <StatusBadge status={log.status} />
                            <span className="flex items-center gap-1.5 font-mono text-[12px] text-muted">
                              <Clock size={12} />
                              {formatDate(log.createdAt)}
                            </span>
                          </div>
                          <p className="mt-2 flex items-center gap-1.5 text-[14px] font-medium text-text">
                            <MapPin size={14} className="text-muted" />
                            {log.location}
                          </p>
                          {log.note && (
                            <p className="mt-1 text-[14px] text-muted">
                              {log.note}
                            </p>
                          )}
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="mt-6 text-[14px] text-muted">
                      No tracking updates recorded yet.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* FedEx-style 3-Column Service Strip */}
      <section className="mx-auto max-w-[1120px] px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div
            data-scroll-reveal
            className="service-card-left rounded-[2px] border border-border bg-surface p-6"
          >
            <p className="font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
              01 / Dispatch
            </p>
            <h2 className="mt-2 font-heading text-[20px] font-semibold text-text">
              Book a Shipment
            </h2>
            <p className="mt-2 text-[14px] text-muted">
              Create a pickup request in seconds and receive an instant{" "}
              <span className="font-mono text-text">HRM-XXXXXX</span> tracking
              code.
            </p>
            <Link
              to="/login"
              className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-medium text-text underline underline-offset-4"
            >
              Sign in to book <ArrowRight size={14} />
            </Link>
          </div>

          <div
            data-scroll-reveal
            className="service-card-center rounded-[2px] border border-border bg-surface p-6"
          >
            <p className="font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
              02 / Custody
            </p>
            <h2 className="mt-2 font-heading text-[20px] font-semibold text-text">
              Live Checkpoint Logs
            </h2>
            <p className="mt-2 text-[14px] text-muted">
              Every scan from pickup to out-for-delivery is timestamped and
              visible without logging in.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab("track")}
              className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-medium text-text underline underline-offset-4"
            >
              Track a parcel <ArrowRight size={14} />
            </button>
          </div>

          <div data-scroll-reveal className="service-card-right rounded-[2px] border border-border bg-surface p-6">
            <p className="font-mono text-[12px] uppercase tracking-[0.06em] text-muted">
              03 / Pricing
            </p>
            <h2 className="mt-2 font-heading text-[20px] font-semibold text-text">
              Flat-Rate Formula
            </h2>
            <p className="mt-2 text-[14px] text-muted">
              No hidden surcharges. Every parcel is billed at{" "}
              <span className="font-mono text-text">₦1,500</span> base plus{" "}
              <span className="font-mono text-text">₦500/kg</span>.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab("rate")}
              className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-medium text-text underline underline-offset-4"
            >
              Calculate rate <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
