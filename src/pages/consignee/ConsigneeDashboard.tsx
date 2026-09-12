import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { consignmentsApi, salesApi, paymentsApi } from "../../api";
import { PaymentSummary } from "../../types";
import { StatCard } from "../../components/common/StatCard";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";
import {
  ShoppingCart,
  Boxes,
  DollarSign,
  CheckCircle,
  XCircle,
  CreditCard,
} from "lucide-react";
import { formatCurrency } from "../../utils/formatters";
import toast from "react-hot-toast";

export const ConsigneeDashboard: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [pendingConsignments, setPendingConsignments] = useState<any[]>([]);
  const [recentSales, setRecentSales] = useState<any[]>([]);
  const [totalCommission, setTotalCommission] = useState(0);
  const [paymentSummary, setPaymentSummary] = useState<PaymentSummary | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [cRes, sRes, pRes] = await Promise.all([
        consignmentsApi.getConsignments({ consigneeId: user?.id }),
        salesApi.getSales(),
        paymentsApi.getSummary(),
      ]);

      if (cRes.success && cRes.data) {
        setPendingConsignments(
          cRes.data.filter((c: any) => c.status === "PENDING"),
        );
      }
      if (sRes.success && sRes.data) {
        setRecentSales(sRes.data);
        const comm = sRes.data.reduce(
          (acc: number, s: any) => acc + Number(s.consigneeEarnings || 0),
          0,
        );
        setTotalCommission(comm);
      }
      if (pRes.success && pRes.data) {
        setPaymentSummary(pRes.data);
      }
    } catch (err) {
      console.error("Consignee dashboard error", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const handleStatusUpdate = async (id: string, status: any) => {
    try {
      await consignmentsApi.updateStatus(id, status);
      toast.success(`Consignment batch ${status.toLowerCase()}!`);
      fetchData();
    } catch (err: any) {
      toast.error("Failed to update status");
    }
  };

  if (loading)
    return <LoadingSpinner fullPage label="Loading Consignee Portal..." />;

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'PAID':
      case 'SETTLED':
        return <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-xs font-bold">PAID IN FULL</span>;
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-black text-foreground tracking-tight">
            Retail Consignee Portal
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Accept incoming product batches, sell items via POS, and track cash payments.
          </p>
        </div>
      </div>

      {/* Primary KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-1 gap-5">
        <StatCard
          title="Pending Incoming Batches"
          value={pendingConsignments.length}
          icon={Boxes}
          color="amber"
          description="Consignments awaiting your review"
        />
      </div>

      {/* Cash Payments & Settlement Reflection Card */}
      {paymentSummary && (
        <div className="p-6 rounded-3xl bg-card border border-border space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-card-foreground flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary" /> Cash Payment & Account Summary
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Reflects cash payments recorded by your consignor upon handover.
              </p>
            </div>
            {getStatusBadge(paymentSummary.paymentStatus)}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-muted/40 border border-border">
              <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                Total Cash Paid
              </span>
              <span className="text-xl font-black text-emerald-500 mt-1 block">
                {formatCurrency(paymentSummary.totalCashPaid)}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-muted/40 border border-border">
              <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                Outstanding Unpaid Balance
              </span>
              <span className="text-xl font-black text-amber-500 mt-1 block">
                {formatCurrency(paymentSummary.outstandingBalance)}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-muted/40 border border-border">
              <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                Total Sales (Your Share)
              </span>
              <span className="text-xl font-black text-indigo-400 mt-1 block">
                {formatCurrency(paymentSummary.totalSalesValue)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Pending Consignment Approvals */}
      {pendingConsignments.length > 0 && (
        <div className="p-6 rounded-3xl bg-amber-500/10 border border-amber-500/20 space-y-4">
          <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2">
            <Boxes className="w-4 h-4" /> Action Required: Incoming Consignment Batches ({pendingConsignments.length})
          </h3>
          <div className="space-y-3">
            {pendingConsignments.map((csg) => (
              <div
                key={csg.id}
                className="p-4 rounded-2xl bg-card border border-border flex items-center justify-between gap-4 text-xs"
              >
                <div>
                  <p className="font-extrabold text-card-foreground">{csg.code}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    From: {csg.consignor?.firstName} {csg.consignor?.lastName} •{" "}
                    {csg.totalQuantity} items ({formatCurrency(csg.totalAmount)})
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleStatusUpdate(csg.id, "ACCEPTED")}
                    className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs shadow-md transition flex items-center gap-1"
                  >
                    <CheckCircle className="w-3.5 h-3.5" /> Accept Stock
                  </button>
                  <button
                    onClick={() => handleStatusUpdate(csg.id, "REJECTED")}
                    className="px-3.5 py-2 rounded-xl bg-secondary text-rose-500 hover:bg-rose-500/20 font-bold text-xs transition flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
