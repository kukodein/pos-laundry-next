"use client";
import { useState } from "react";
import { Minus, Plus, Trash2, ReceiptText } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { useCartStore } from "@/store/cart-store";
import { formatIDR, generateOrderId } from "@/lib/format";
import type { Order } from "@/lib/data/types";

interface CartPanelProps {
  onConfirm: (order: Order) => Promise<void>;
}

export function CartPanel({ onConfirm }: CartPanelProps) {
  const {
    items,
    customerName,
    customerPhone,
    notes,
    incrementQty,
    removeItem,
    setCustomerName,
    setCustomerPhone,
    setNotes,
    total,
    reset,
  } = useCartStore();

  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = items.length > 0 && customerName.trim().length > 0;

  async function handleConfirm() {
    setSubmitting(true);
    const order: Order = {
      id: generateOrderId(),
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim() || undefined,
      notes: notes.trim() || undefined,
      items,
      total: total(),
      createdAt: new Date().toISOString(),
      status: "queued",
      syncAttempts: 0,
    };
    await onConfirm(order);
    setSubmitting(false);
    setOpen(false);
    reset();
  }

  return (
    <Card className="sticky top-4 flex h-fit flex-col gap-0 py-0">
      <CardHeader className="border-b py-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <ReceiptText className="text-primary size-4" />
          Pesanan Saat Ini
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-col gap-3 py-4">
        {items.length === 0 ? (
          <p className="text-muted-foreground py-8 text-center text-sm">
            Pilih layanan untuk mulai pesanan.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {items.map((item) => (
              <div key={item.serviceId} className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.name}</p>
                  <p className="text-muted-foreground font-mono text-xs">
                    {formatIDR(item.price)} /{item.unit}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    size="icon"
                    variant="outline"
                    className="size-7"
                    onClick={() => incrementQty(item.serviceId, -1)}
                  >
                    <Minus className="size-3" />
                  </Button>
                  <span className="w-5 text-center font-mono text-sm">{item.qty}</span>
                  <Button
                    size="icon"
                    variant="outline"
                    className="size-7"
                    onClick={() => incrementQty(item.serviceId, 1)}
                  >
                    <Plus className="size-3" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-7 text-destructive hover:text-destructive"
                    onClick={() => removeItem(item.serviceId)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      {items.length > 0 && (
        <>
          <Separator />
          <CardContent className="flex flex-col gap-3 py-4">
            <div className="grid gap-1.5">
              <Label htmlFor="customerName">Nama pelanggan</Label>
              <Input
                id="customerName"
                placeholder="cth. Bu Sri"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="customerPhone">No. HP (opsional)</Label>
              <Input
                id="customerPhone"
                placeholder="08xx"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="notes">Catatan (opsional)</Label>
              <Textarea
                id="notes"
                placeholder="cth. jangan pakai pewangi"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </CardContent>

          <Separator />
          <CardFooter className="flex flex-col gap-3 py-4">
            <div className="flex w-full items-center justify-between">
              <span className="text-sm font-medium">Total</span>
              <span className="font-display text-lg font-bold">{formatIDR(total())}</span>
            </div>

            <Dialog open={open} onOpenChange={setOpen}>
              <Button
                className="w-full"
                size="lg"
                variant="accent"
                disabled={!canSubmit}
                onClick={() => setOpen(true)}
              >
                Selesaikan Pesanan
              </Button>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Konfirmasi pesanan</DialogTitle>
                  <DialogDescription>
                    Pesanan atas nama <strong>{customerName || "-"}</strong> senilai{" "}
                    <strong>{formatIDR(total())}</strong> akan disimpan dan disinkron ke
                    Google Sheets saat online.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Batal</Button>
                  </DialogClose>
                  <Button onClick={handleConfirm} disabled={submitting}>
                    {submitting ? "Menyimpan..." : "Konfirmasi & Simpan"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardFooter>
        </>
      )}
    </Card>
  );
}
