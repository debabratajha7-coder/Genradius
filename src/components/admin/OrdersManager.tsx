"use client";

import { Fragment, useEffect, useState } from "react";
import { formatINR } from "@/lib/format";

type AddressSnapshot = {
  fullName: string;
  phone: string;
  email: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
};

type OrderItem = {
  title: string;
  size: string;
  qty: number;
  price: number;
  qikinkSku?: string;
};

type TimelineEvent = {
  status: string;
  at: string;
  note: string;
};

type OrderRow = {
  _id: string;
  orderNumber: string;
  merchantOrderId: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  shippingAddress: AddressSnapshot | null;
  subtotal: number;
  shippingFee: number;
  codFee: number;
  total: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  courier: string;
  awb: string;
  trackingUrl: string;
  shiprocketOrderId: string;
  qikinkOrderId: string;
  createdAt: string;
  items: OrderItem[];
  timeline: TimelineEvent[];
};

export function OrdersManager() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [msg, setMsg] = useState("");

  function toggleRow(id: string) {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  async function load() {
    const res = await fetch("/api/admin/orders");
    const data = await res.json();
    setOrders(data.orders || []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function retry(orderNumber: string, provider: "qikink" | "shiprocket") {
    setMsg("");
    const res = await fetch("/api/admin/orders", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        provider === "qikink"
          ? { orderNumber, retryQikink: true }
          : { orderNumber, retryShiprocket: true },
      ),
    });
    const data = await res.json();
    const label = provider === "qikink" ? "Qikink" : "Shiprocket";
    if (!res.ok) setMsg(data.error || `${label} retry failed`);
    else setMsg(`${label}: ${data.skipped ? "skipped" : "ok"}`);
    await load();
  }

  return (
    <div>
      {msg ? <p className="mb-3 text-sm font-semibold">{msg}</p> : null}
      <div className="overflow-x-auto rounded-md border-2 border-[var(--ink)] bg-white shadow-[4px_4px_0_0_var(--ink)]">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b-2 border-[var(--ink)] text-[10px] font-extrabold tracking-wider uppercase">
            <tr>
              <th className="px-3 py-2">Order</th>
              <th className="px-3 py-2">Customer</th>
              <th className="px-3 py-2">Pay</th>
              <th className="px-3 py-2">Total</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Fulfillment</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => {
              const isOpen = Boolean(expanded[o._id]);
              const addr = o.shippingAddress;
              const fullName = addr?.fullName || o.name;
              const phone = addr?.phone || o.phone;
              const email = addr?.email || o.email;
              const line1 = addr?.line1 || o.address;
              const line2 = addr?.line2 || "";
              const city = addr?.city || o.city;
              const state = addr?.state || o.state;
              const pincode = addr?.pincode || o.pincode;
              const country = addr?.country || "India";

              return (
                <Fragment key={o._id}>
                  <tr className="border-t border-[var(--ink)]/10">
                    <td className="px-3 py-2 font-mono text-xs">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleRow(o._id)}
                          aria-expanded={isOpen}
                          className="inline-flex items-center gap-1 rounded border border-[var(--ink)]/30 bg-[var(--surface)] px-2 py-0.5 font-sans text-[10px] font-extrabold uppercase transition hover:border-[var(--ink)] hover:bg-[var(--pop)]"
                        >
                          <span>{isOpen ? "Hide" : "Details"}</span>
                          <span aria-hidden>{isOpen ? "▴" : "▾"}</span>
                        </button>
                        <span>{o.orderNumber || o.merchantOrderId}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <p className="font-semibold">{fullName}</p>
                      <p className="text-xs text-[var(--moss)]">
                        {phone} · {city} {pincode}
                      </p>
                    </td>
                    <td className="px-3 py-2 text-xs uppercase">
                      {o.paymentMethod}
                      <br />
                      {o.paymentStatus}
                    </td>
                    <td className="px-3 py-2 font-bold">{formatINR(o.total)}</td>
                    <td className="px-3 py-2 text-xs font-extrabold uppercase">
                      {o.status}
                    </td>
                    <td className="px-3 py-2 text-xs">
                      {o.qikinkOrderId ? `QK ${o.qikinkOrderId}` : ""}
                      {o.qikinkOrderId && o.shiprocketOrderId ? " · " : ""}
                      {o.shiprocketOrderId ? `SR ${o.shiprocketOrderId}` : ""}
                      {!o.qikinkOrderId && !o.shiprocketOrderId ? "—" : ""}
                      {o.awb ? ` · AWB ${o.awb}` : ""}
                      <div className="mt-1 flex gap-3">
                        <button
                          type="button"
                          className="text-[10px] font-extrabold uppercase underline"
                          onClick={() =>
                            void retry(o.orderNumber || o.merchantOrderId, "qikink")
                          }
                        >
                          Retry Qikink
                        </button>
                        <button
                          type="button"
                          className="text-[10px] font-extrabold uppercase underline"
                          onClick={() =>
                            void retry(
                              o.orderNumber || o.merchantOrderId,
                              "shiprocket",
                            )
                          }
                        >
                          Retry Shiprocket
                        </button>
                      </div>
                    </td>
                  </tr>

                  {isOpen ? (
                    <tr className="border-t border-[var(--ink)]/10 bg-[var(--surface)]/60">
                      <td colSpan={6} className="px-4 py-4">
                        <div className="grid gap-4 md:grid-cols-3">
                          <div>
                            <p className="text-[10px] font-extrabold tracking-wider text-[var(--moss)] uppercase">
                              Shipping Address
                            </p>
                            <div className="mt-1.5 space-y-0.5 text-xs">
                              <p className="font-bold">{fullName}</p>
                              {line1 ? <p>{line1}</p> : null}
                              {line2 ? <p>{line2}</p> : null}
                              <p>
                                {[city, state].filter(Boolean).join(", ")}{" "}
                                {pincode}
                              </p>
                              <p>{country}</p>
                              <p className="pt-1 text-[var(--moss)]">
                                Phone: <span className="font-semibold text-[var(--ink)]">{phone}</span>
                              </p>
                              {email ? (
                                <p className="text-[var(--moss)]">
                                  Email: <span className="font-semibold text-[var(--ink)]">{email}</span>
                                </p>
                              ) : null}
                            </div>
                          </div>

                          <div>
                            <p className="text-[10px] font-extrabold tracking-wider text-[var(--moss)] uppercase">
                              Items ({o.items?.length || 0})
                            </p>
                            <ul className="mt-1.5 space-y-1 text-xs">
                              {(o.items || []).map((item, idx) => (
                                <li
                                  key={`${item.title}-${item.size}-${idx}`}
                                  className="flex justify-between gap-2"
                                >
                                  <span>
                                    <span className="font-semibold">{item.title}</span>{" "}
                                    · {item.size} × {item.qty}
                                    {item.qikinkSku ? (
                                      <span className="ml-1 font-mono text-[10px] text-[var(--moss)]">
                                        ({item.qikinkSku})
                                      </span>
                                    ) : null}
                                  </span>
                                  <span className="font-semibold">
                                    {formatINR(item.price * item.qty)}
                                  </span>
                                </li>
                              ))}
                            </ul>
                            <div className="mt-2 space-y-0.5 border-t border-[var(--ink)]/10 pt-2 text-xs">
                              <div className="flex justify-between text-[var(--moss)]">
                                <span>Subtotal</span>
                                <span>{formatINR(o.subtotal)}</span>
                              </div>
                              <div className="flex justify-between text-[var(--moss)]">
                                <span>Shipping</span>
                                <span>{o.shippingFee ? formatINR(o.shippingFee) : "Free"}</span>
                              </div>
                              {o.codFee ? (
                                <div className="flex justify-between text-[var(--moss)]">
                                  <span>COD fee</span>
                                  <span>{formatINR(o.codFee)}</span>
                                </div>
                              ) : null}
                              <div className="flex justify-between font-bold">
                                <span>Total</span>
                                <span>{formatINR(o.total)}</span>
                              </div>
                            </div>
                          </div>

                          <div>
                            <p className="text-[10px] font-extrabold tracking-wider text-[var(--moss)] uppercase">
                              Timeline & Tracking
                            </p>
                            <div className="mt-1.5 space-y-1 text-xs">
                              {o.createdAt ? (
                                <p className="text-[var(--moss)]">
                                  Placed: {new Date(o.createdAt).toLocaleString("en-IN")}
                                </p>
                              ) : null}
                              {o.courier || o.awb ? (
                                <p>
                                  {o.courier ? `${o.courier} · ` : ""}
                                  {o.trackingUrl ? (
                                    <a
                                      href={o.trackingUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="font-semibold underline"
                                    >
                                      AWB {o.awb}
                                    </a>
                                  ) : (
                                    o.awb
                                  )}
                                </p>
                              ) : null}
                              {o.timeline?.length ? (
                                <ul className="mt-1.5 space-y-1 border-t border-[var(--ink)]/10 pt-1.5">
                                  {o.timeline.slice(-5).map((t, idx) => (
                                    <li key={`${t.status}-${idx}`} className="text-[11px]">
                                      <span className="font-mono font-bold uppercase">
                                        {t.status}
                                      </span>
                                      {t.note ? ` — ${t.note}` : ""}
                                    </li>
                                  ))}
                                </ul>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : null}
                </Fragment>
              );
            })}
            {!orders.length && (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-sm text-[var(--moss)]">
                  No orders yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
