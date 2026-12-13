import React, { useState, useEffect } from 'react';
import { paymentsApi } from '../../api';
import { Payment, PaymentSummary } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { StatCard } from '../../components/common/StatCard';
import { DollarSign, Clock, CreditCard, Package, Info } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export const ConsigneePaymentsPage: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [summary, setSummary] = useState<PaymentSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [payRes, sumRes] = await Promise.all([
        paymentsApi.getPayments(),
        paymentsApi.getSummary(),
      ]);
      if (payRes.success && payRes.data) setPayments(payRes.data);
      if (sumRes.success && sumRes.data) setSummary(sumRes.data);
    } catch (err) {
      toast.error('Failed to load payment ledger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner fullPage label="Loading cash payment ledger..." />;

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'PAID':
      case 'SETTLED':
        return <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-xs font-bold">PAID / SETTLED</span>;
      case 'ADVANCE_CREDIT':
        return <span className="px-3 py-1 rounded-full bg-violet-500/10 text-violet-500 border border-violet-500/20 text-xs font-bold">ADVANCE CREDIT</span>;
      case 'PARTIALLY_PAID':
        return <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 text-xs font-bold">PARTIALLY PAID</span>;
      default:
        return <span className="px-3 py-1 rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/20 text-xs font-bold">UNPAID BALANCE</span>;
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-foreground">Cash Payments & Settlements</h1>
          <p className="text-xs text-muted-foreground mt-1">
            View cash payments logged by your consignors and monitor your outstanding balance.
          </p>
        </div>
      </div>

      {/* Information Banner */}
      <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 flex items-center gap-3 text-xs text-foreground font-medium">
        <Info className="w-5 h-5 text-primary shrink-0" />
        <p>
          Cash payment receipts are recorded directly by your consignor when cash is received for sold goods. Each payment (including advance payments) automatically reduces your outstanding balance below.
        </p>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-2xl bg-card border border-border">
            <span className="text-xs font-bold text-card-foreground">Overall Settlement Status:</span>
            {getStatusBadge(summary.paymentStatus)}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <StatCard
              title="Total Consigned Goods Value"
              value={formatCurrency(summary.totalConsignedValue)}
              icon={Package}
              color="emerald"
              description="Total value of consignments you accepted"
            />
            <StatCard
              title="Total Cash Paid"
              value={formatCurrency(summary.totalCashPaid)}
              icon={DollarSign}
              color="cyan"
              description="Payments recorded by your consignor (settlement & advance)"
            />
            <StatCard
              title="Outstanding Unpaid Balance"
              value={formatCurrency(summary.outstandingBalance)}
              icon={Clock}
              color="amber"
              description="What you still owe (consigned value - payments - returns)"
            />
            <StatCard
              title="Advance Payment Credit"
              value={formatCurrency(summary.advanceAmount)}
              icon={CreditCard}
              color="violet"
              description="Overpaid / advance credit against future consignments"
            />
            <StatCard
              title="Returned Goods Value"
              value={formatCurrency(summary.totalReturnValue)}
              icon={Package}
              color="rose"
              description="Value of goods returned to consignors"
            />
          </div>
        </div>
      )}

      {/* Payment History Table */}
      <div className="rounded-3xl bg-card border border-border overflow-hidden space-y-4 p-6">
        <h3 className="text-base font-bold text-card-foreground">Cash Payment Receipts Log</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-muted-foreground uppercase tracking-wider text-[10px] bg-muted/50 border-b border-border">
              <tr>
                <th className="p-4">Reference #</th>
                <th className="p-4">Consignor (Recipient)</th>
                <th className="p-4">Amount Recorded</th>
                <th className="p-4">Category</th>
                <th className="p-4">Method</th>
                <th className="p-4">Date</th>
                <th className="p-4">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-card-foreground font-medium">
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-muted-foreground text-xs">
                    No cash payment records logged by your consignor yet.
                  </td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p.id} className="hover:bg-muted/40 transition">
                    <td className="p-4 font-extrabold text-primary">{p.reference}</td>
                    <td className="p-4 font-bold">
                      {p.receiver ? `${p.receiver.firstName} ${p.receiver.lastName}` : 'Consignor'}
                    </td>
                    <td className="p-4 font-extrabold text-emerald-500">{formatCurrency(p.amount)}</td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-lg bg-primary/10 text-primary text-[10px] font-bold">
                        {p.category}
                      </span>
                    </td>
                    <td className="p-4 font-bold text-muted-foreground">CASH</td>
                    <td className="p-4 text-muted-foreground text-[11px]">{formatDate(p.createdAt)}</td>
                    <td className="p-4 text-muted-foreground">{p.notes || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
