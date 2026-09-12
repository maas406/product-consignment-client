import React from 'react';
import { Modal } from './Modal';
import { Sale } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Printer, ShoppingBag, CheckCircle } from 'lucide-react';

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  sale: Sale | null;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ isOpen, onClose, sale }) => {
  if (!sale) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="md">
      <div className="space-y-6 print:p-0" id="receipt-print-area">
        {/* Header */}
        <div className="text-center pb-6 border-b border-border">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 mb-3">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-black text-popover-foreground">ConsignHub</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Official Sales Receipt</p>
          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-xs font-bold border border-emerald-500/20">
            <CheckCircle className="w-3.5 h-3.5" /> PAID IN FULL
          </div>
        </div>

        {/* Invoice Info Grid */}
        <div className="grid grid-cols-2 gap-3 text-xs bg-muted/40 p-4 rounded-2xl border border-border">
          <div>
            <span className="text-muted-foreground font-medium">Receipt No:</span>
            <p className="font-extrabold text-primary mt-0.5">{sale.receiptNumber}</p>
          </div>
          <div>
            <span className="text-muted-foreground font-medium">Date & Time:</span>
            <p className="font-bold text-popover-foreground mt-0.5">{formatDate(sale.createdAt)}</p>
          </div>
          <div>
            <span className="text-muted-foreground font-medium">Customer Name:</span>
            <p className="font-semibold text-popover-foreground mt-0.5">{sale.customerName || 'Walk-in Customer'}</p>
          </div>
          <div>
            <span className="text-muted-foreground font-medium">Payment Method:</span>
            <p className="font-semibold text-popover-foreground mt-0.5">{sale.paymentMethod}</p>
          </div>
        </div>

        {/* Line Items */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Items Purchased</p>
          <div className="divide-y divide-border bg-muted/40 rounded-2xl border border-border overflow-hidden">
            {sale.items?.map((item) => (
              <div key={item.id} className="p-3.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-popover-foreground">{item.product?.name || 'Item'}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {item.quantity} x {formatCurrency(item.unitPrice)}
                  </p>
                </div>
                <div className="font-extrabold text-popover-foreground">
                  {formatCurrency(item.totalPrice)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Total Summary */}
        <div className="pt-4 border-t border-border space-y-2 text-xs">
          <div className="flex items-center justify-between font-extrabold text-base text-popover-foreground pt-2 border-t border-border">
            <span>Total Paid:</span>
            <span className="text-emerald-500">{formatCurrency(sale.totalAmount)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-4 flex items-center justify-between gap-3 print:hidden">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-secondary border border-border text-xs font-semibold text-secondary-foreground hover:bg-secondary/80"
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold shadow-lg flex items-center gap-2"
          >
            <Printer className="w-4 h-4" /> Print Receipt
          </button>
        </div>
      </div>
    </Modal>
  );
};
