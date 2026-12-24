"use client";

import { formatCurrency, formatDate } from "@/lib/utils";
import { Order } from "@/types";
import { Printer } from "lucide-react";
import { Button } from "../ui/button";
import Modal from "./elements/Modal";
import StatusBadge from "./StatusBadge";

interface PrintableInvoiceModalProps {
  order: Order;
  open: boolean;
  onClose: () => void;
}

export default function PrintableInvoiceModal({
  order,
  open,
  onClose,
}: PrintableInvoiceModalProps) {
  return (
    <Modal open={open} onClose={onClose} className="sm:max-w-2xl">
      <div id="printable-invoice" className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
          <div>
            <p className="font-editorial text-2xl font-bold tracking-tight text-primary">
              EASYNESS
            </p>
            <p className="text-xs tracking-[0.2em] uppercase text-accent">
              Curated Small Business Boutique
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Official Order Receipt
            </p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-foreground">
              {order.orderNumber}
            </p>
            <p className="text-xs text-muted-foreground">
              Issued {formatDate(order.createdAt)}
            </p>
          </div>
        </div>

        <div className="grid gap-4 rounded-xl bg-secondary/50 p-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Ship To
            </p>
            <p className="mt-1 font-semibold text-foreground">
              {order.shippingName}
            </p>
            <p className="text-ink-secondary">{order.shippingStreet}</p>
            <p className="text-ink-secondary">
              {order.shippingCity}, {order.shippingPostalCode}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {order.shippingPhone}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Payment Summary
            </p>
            <div className="mt-1.5 flex sm:justify-end">
              <StatusBadge status={order.paymentStatus} />
            </div>
            <p className="mt-1.5 break-all font-mono text-xs text-muted-foreground">
              TXN: {order.transactionId}
            </p>
            {order.payment?.gatewayCardType && (
              <p className="text-xs text-ink-secondary">
                Method: {order.payment.gatewayCardType}
              </p>
            )}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[420px] text-left text-xs sm:text-sm">
            <thead className="bg-secondary/60 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-3 py-2.5 sm:px-4 sm:py-3">Item</th>
                <th className="px-3 py-2.5 text-center sm:px-4 sm:py-3">Qty</th>
                <th className="px-3 py-2.5 text-right sm:px-4 sm:py-3">Unit Price</th>
                <th className="px-3 py-2.5 text-right sm:px-4 sm:py-3">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-3 py-2.5 font-medium text-foreground sm:px-4 sm:py-3">
                    {item.productTitle}
                  </td>
                  <td className="px-3 py-2.5 text-center text-ink-secondary sm:px-4 sm:py-3">
                    {item.quantity}
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap text-ink-secondary sm:px-4 sm:py-3">
                    {formatCurrency(item.unitPrice)}
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap font-semibold text-foreground sm:px-4 sm:py-3">
                    {formatCurrency(item.lineTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="w-full space-y-1.5 text-sm sm:ml-auto sm:max-w-xs">
          <div className="flex justify-between text-ink-secondary">
            <span>Subtotal</span>
            <span>{formatCurrency(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-ink-secondary">
            <span>Shipping</span>
            <span>
              {order.shippingFee === 0
                ? "Complimentary"
                : formatCurrency(order.shippingFee)}
            </span>
          </div>
          <div className="flex justify-between border-t border-border pt-2 text-base font-bold text-foreground">
            <span>Total</span>
            <span className="text-primary">
              {formatCurrency(order.totalAmount)}
            </span>
          </div>
        </div>

        <div className="no-print flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">
            Close
          </Button>
          <Button onClick={() => window.print()} className="w-full sm:w-auto">
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </Button>
        </div>
      </div>
    </Modal>
  );
}
