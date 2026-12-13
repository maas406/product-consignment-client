import React, { useState, useEffect } from 'react';
import { paymentsApi, usersApi, consignmentsApi } from '../../api';
import { Payment, PaymentSummary, User, Consignment } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { StatCard } from '../../components/common/StatCard';
import { Modal } from '../../components/common/Modal';
import { DollarSign, CreditCard, Clock, Package, Plus, TrendingUp } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export const ConsignorPaymentsPage: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [summary, setSummary] = useState<PaymentSummary | null>(null);
  const [consignees, setConsignees] = useState<User[]>([]);
  const [consignments, setConsignments] = useState<Consignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [paymentForm, setPaymentForm] = useState({
    payerId: '',
    consignmentId: '',
    amount: '',
    category: 'SETTLEMENT' as 'SETTLEMENT' | 'ADVANCE',
    notes: '',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [payRes, sumRes, userRes, csgRes] = await Promise.all([
        paymentsApi.getPayments(),
        paymentsApi.getSummary(),
        usersApi.getUsers(),
        consignmentsApi.getConsignments(),
      ]);
      if (payRes.success && payRes.data) setPayments(payRes.data);
      if (sumRes.success && sumRes.data) setSummary(sumRes.data);
      if (userRes.success && userRes.data) {
        setConsignees(userRes.data.filter((u) => u.role === 'CONSIGNEE'));
      }
      if (csgRes.success && csgRes.data) setConsignments(csgRes.data);
    } catch (err) {
      toast.error('Failed to load payment history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Consignments (accepted/completed) belonging to the currently selected consignee
  const payerConsignments = paymentForm.payerId
    ? consignments.filter(
        (c) =>
          c.consigneeId === paymentForm.payerId &&
          (c.status === 'ACCEPTED' || c.status === 'COMPLETED')
      )
    : [];

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentForm.payerId || !paymentForm.amount || Number(paymentForm.amount) <= 0) {
      toast.error('Select a consignee and enter a valid cash amount');
      return;
    }

    setSubmitting(true);
    try {
      await paymentsApi.createPayment({
        payerId: paymentForm.payerId, // Consignee paying cash
        amount: Number(paymentForm.amount),
        category: paymentForm.category,
        consignmentId: paymentForm.consignmentId || undefined,
        notes: paymentForm.notes,
      });

      toast.success('Cash payment received recorded successfully!');
      setIsModalOpen(false);
      setPaymentForm({ payerId: '', consignmentId: '', amount: '', category: 'SETTLEMENT', notes: '' });
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to record cash payment');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage label="Loading cash payment ledger..." />;

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'PAID':
      case 'SETTLED':
        return <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-xs font-bold">SETTLED / PAID IN FULL</span>;
      case 'ADVANCE_CREDIT':
        return <span className="px-3 py-1 rounded-full bg-violet-500/10 text-violet-500 border border-violet-500/20 text-xs font-bold">ADVANCE CASH RECEIVED</span>;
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
            Track the value of consignments accepted by each consignee, log cash payments received (settlements & advance payments), and monitor outstanding balances.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold shadow-lg transition flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Record Cash Payment Received
        </button>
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
              description="Total value of consignments accepted by consignees"
            />
            <StatCard
              title="Total Cash Received"
              value={formatCurrency(summary.totalCashPaid)}
              icon={DollarSign}
              color="cyan"
              description="Payments received (advance payments reduce what is owed)"
            />
            <StatCard
              title="Outstanding Unpaid Balance"
              value={formatCurrency(summary.outstandingBalance)}
              icon={Clock}
              color="amber"
              description="What consignees still owe you (consigned value - payments - returns)"
            />
            <StatCard
              title="Advance Payment Credit"
              value={formatCurrency(summary.advanceAmount)}
              icon={CreditCard}
              color="violet"
              description="Overpaid / advance cash on account"
            />
            <StatCard
              title="Returned Goods Value"
              value={formatCurrency(summary.totalReturnValue)}
              icon={TrendingUp}
              color="rose"
              description="Value of returned goods deducted from balances"
            />
          </div>
        </div>
      )}

      {/* Payment History Table */}
      <div className="rounded-3xl bg-card border border-border overflow-hidden space-y-4 p-6">
        <h3 className="text-base font-bold text-card-foreground">Cash Received Audit Trail</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-muted-foreground uppercase tracking-wider text-[10px] bg-muted/50 border-b border-border">
              <tr>
                <th className="p-4">Reference #</th>
                <th className="p-4">Payer (Consignee)</th>
                <th className="p-4">Amount Received</th>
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
                    No cash payment records registered yet. Click "Record Cash Payment Received" to log a payment.
                  </td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p.id} className="hover:bg-muted/40 transition">
                    <td className="p-4 font-extrabold text-primary">{p.reference}</td>
                    <td className="p-4 font-bold">
                      {p.payer ? `${p.payer.firstName} ${p.payer.lastName}` : 'Consignee'}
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

      {/* Record Payment Modal */}
      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Record Cash Payment Received from Consignee"
        >
          <form onSubmit={handleRecordPayment} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Select Consignee Payer *
              </label>
              <select
                required
                value={paymentForm.payerId}
                onChange={(e) => setPaymentForm({ ...paymentForm, payerId: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-input border border-border text-foreground text-xs focus:outline-none"
              >
                <option value="">-- Choose Consignee --</option>
                {consignees.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.firstName} {c.lastName} ({c.email})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Consignment (Optional)
              </label>
              <select
                value={paymentForm.consignmentId}
                onChange={(e) => setPaymentForm({ ...paymentForm, consignmentId: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-input border border-border text-foreground text-xs focus:outline-none"
              >
                <option value="">-- Not linked to a specific consignment --</option>
                {payerConsignments.map((csg) => (
                  <option key={csg.id} value={csg.id}>
                    {csg.code} ({formatCurrency(csg.totalAmount)})
                  </option>
                ))}
              </select>
              {paymentForm.payerId && payerConsignments.length === 0 && (
                <p className="text-[10px] text-muted-foreground mt-1">
                  No active consignments for this consignee to reference.
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Payment Category *
              </label>
              <select
                value={paymentForm.category}
                onChange={(e) => setPaymentForm({ ...paymentForm, category: e.target.value as 'SETTLEMENT' | 'ADVANCE' })}
                className="w-full px-4 py-3 rounded-xl bg-input border border-border text-foreground text-xs focus:outline-none"
              >
                <option value="SETTLEMENT">SETTLEMENT (Cash Paid for Sold Items)</option>
                <option value="ADVANCE">ADVANCE (Prepayment / Advance Cash)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Cash Amount (₦) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={paymentForm.amount}
                onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                placeholder="25000.00"
                className="w-full px-4 py-3 rounded-xl bg-input border border-border text-foreground text-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Notes / Reference (Optional)
              </label>
              <input
                type="text"
                value={paymentForm.notes}
                onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })}
                placeholder="Received cash at store location..."
                className="w-full px-4 py-3 rounded-xl bg-input border border-border text-foreground text-xs focus:outline-none"
              />
            </div>

            <div className="pt-3 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-secondary border border-border text-xs font-semibold text-secondary-foreground"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold shadow-lg disabled:opacity-50"
              >
                Log Payment Received
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
