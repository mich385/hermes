import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Search,
  Calculator,
  MapPin,
  Clock,
  Package,
  ArrowRight,
  Truck,
  ShieldCheck,
  Headphones,
  Globe2,
  PackageCheck,
  Building2,
  Clock3,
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

      {/* How Hermes Works */}
      <section className="border-y border-border bg-bg py-16 sm:py-20">
        <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
          <div data-scroll-reveal className="service-card-left max-w-[620px]">
            <p className="font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-muted">
              How It Works
            </p>
            <h2 className="mt-2 font-heading text-[32px] font-bold leading-tight text-text sm:text-[40px]">
              From booking to doorstep, every step stays visible.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden border border-border bg-border md:grid-cols-3">
            {[
              { number: "01", icon: Package, title: "Create a booking", text: "Enter the sender, receiver, pickup, delivery, and parcel details in one simple form.", animation: "service-card-left" },
              { number: "02", icon: Truck, title: "We move the parcel", text: "Your shipment enters the Hermes network and receives verified checkpoint updates.", animation: "service-card-center" },
              { number: "03", icon: PackageCheck, title: "Track every milestone", text: "Follow the delivery journey with timestamped statuses, locations, and notes.", animation: "service-card-right" },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <article key={step.number} data-scroll-reveal className={`${step.animation} bg-surface p-6 sm:p-8`}>
                  <div className="flex items-center justify-between">
                    <Icon size={24} strokeWidth={1.5} className="text-text" />
                    <span className="font-mono text-[12px] text-muted">{step.number}</span>
                  </div>
                  <h3 className="mt-12 font-heading text-[22px] font-semibold text-text">{step.title}</h3>
                  <p className="mt-2 text-[14px] leading-6 text-muted">{step.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Network Statistics */}
      <section className="bg-accent py-14 text-on-accent sm:py-16">
        <div className="mx-auto grid max-w-[1120px] grid-cols-2 gap-px px-4 sm:px-6 lg:grid-cols-4">
          {[
            ["24 / 7", "Shipment visibility"],
            ["Nationwide", "Delivery network"],
            ["₦1,500", "Starting base rate"],
            ["One code", "End-to-end tracking"],
          ].map(([value, label]) => (
            <div key={label} data-scroll-reveal className="service-card-center border border-white/15 px-4 py-8 text-center">
              <p className="font-heading text-[24px] font-bold sm:text-[32px]">{value}</p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.06em] opacity-70">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose Hermes */}
      <section className="bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div data-scroll-reveal className="service-card-left lg:col-span-5">
              <p className="font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-muted">Why Hermes</p>
              <h2 className="mt-2 font-heading text-[32px] font-bold leading-tight text-text sm:text-[40px]">Reliable delivery without the guesswork.</h2>
              <p className="mt-4 max-w-[480px] text-[15px] leading-7 text-muted">
                From personal parcels to business deliveries, Hermes keeps customers informed with clear pricing, accessible tracking, and consistent status updates.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {[
                { icon: ShieldCheck, title: "Secure handling", text: "Shipment details are protected behind authenticated customer and administrator access.", animation: "service-card-right" },
                { icon: Globe2, title: "Regional coverage", text: "Plan domestic routes across cities and regional courier corridors.", animation: "service-card-right" },
                { icon: Clock3, title: "Status checkpoints", text: "Follow pickup, transit, delivery, and exception updates from one place.", animation: "service-card-left" },
                { icon: Headphones, title: "Clear support", text: "Track important shipment information without needing to contact an agent.", animation: "service-card-right" },
              ].map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <article key={benefit.title} data-scroll-reveal className={`${benefit.animation} border border-border p-5`}>
                    <Icon size={22} strokeWidth={1.5} className="text-text" />
                    <h3 className="mt-5 font-heading text-[18px] font-semibold text-text">{benefit.title}</h3>
                    <p className="mt-2 text-[14px] leading-6 text-muted">{benefit.text}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="border-t border-border bg-bg py-16 sm:py-20">
        <div data-scroll-reveal className="service-card-center mx-auto max-w-[1120px] px-4 text-center sm:px-6">
          <Building2 size={28} strokeWidth={1.5} className="mx-auto text-text" />
          <h2 className="mt-5 font-heading text-[32px] font-bold leading-tight text-text sm:text-[44px]">Ready to send your next parcel?</h2>
          <p className="mx-auto mt-3 max-w-[560px] text-[15px] text-muted">
            Book a shipment, create a tracking code, and stay informed until the parcel reaches its destination.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/login" className="rounded-[2px] bg-accent px-6 py-3 text-[14px] font-medium text-on-accent no-underline">
              Get Started
            </Link>
            <button
              type="button"
              onClick={() => {
                setActiveTab("track");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="rounded-[2px] border border-border px-6 py-3 text-[14px] font-medium text-text"
            >
              Track a Parcel
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
