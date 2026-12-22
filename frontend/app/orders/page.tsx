"use client";

import Image from "next/image";
import Link from "next/link";
import { useStore } from "@/components/store-provider";
import { EmptyState, PageIntro } from "@/components/ui";
import { formatDate, formatMoney, paymentMethodLabels } from "@/lib/format";
import type { Order } from "@/lib/types";

const flow = ["Confirmed", "Preparing", "In transit", "Delivered"];

function stageIndex(order: Order) {
  if (order.status === "Cancelled") return -2;
  if (order.status === "Pending confirmation") return -1;
  return flow.findIndex((step) => order.status.toLowerCase().includes(step.toLowerCase()));
}

export default function OrdersPage() {
  const { orders, currency } = useStore();

  return (
    <main className="page-shell orders-page">
      <PageIntro eyebrow="YOUR ACCOUNT" title="Orders" description="Track requests, review totals and see payment choices." action={<span className="result-count">{orders.length} orders</span>} />

      {orders.length === 0 ? (
        <EmptyState
          icon="↗"
          title="No orders yet"
          description="When you place an order, its status and details will appear here."
          action={<Link className="btn-primary" href="/shop">Browse products</Link>}
        />
      ) : (
        <div className="order-list">
          {orders.map((order) => {
            const index = stageIndex(order);
            return (
              <article className="order-card" key={order.id}>
                <header className="order-card-head">
                  <div>
                    <span className="section-kicker">ORDER {order.id}</span>
                    <h2>{order.items.length} item{order.items.length === 1 ? "" : "s"} · {formatDate(order.createdAt)}</h2>
                    <small>Reference {order.reference}</small>
                  </div>
                  <span className={`status-pill status-${order.status.toLowerCase().replace(/\s+/g, "-")}`}>{order.status}</span>
                </header>

                <div className="order-items">
                  {order.items.map((item) => (
                    <div className="order-item" key={item.productId}>
                      <div className="order-item-media"><Image src={item.imageUrl} alt={item.name} fill sizes="70px" /></div>
                      <div><strong>{item.name}</strong><small>{item.quantity} × {formatMoney(item.unitPrice, currency)}</small></div>
                      <Link href={`/product/${item.productId}`}>View product</Link>
                    </div>
                  ))}
                </div>

                {index >= 0 ? (
                  <div className="order-progress" aria-label={`Order stage: ${order.status}`}>
                    {flow.map((step, stepIndex) => (
                      <div className={`progress-step ${stepIndex <= index ? "done" : ""}`} key={step}>
                        <span aria-hidden="true">{stepIndex <= index ? "✓" : stepIndex + 1}</span>
                        <small>{step}</small>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="order-pending-note">Payment is awaiting verification. No fulfilment has started.</p>
                )}

                <footer className="order-card-foot">
                  <div>
                    <span>Paid with <strong>{paymentMethodLabels[order.paymentMethod]}</strong></span>
                    <span>Delivering to <strong>{order.address.city}, {order.address.country}</strong></span>
                  </div>
                  <div className="order-total"><small>Total</small><strong>{formatMoney(order.total, currency)}</strong></div>
                </footer>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
