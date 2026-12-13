import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { consignmentsApi, paymentsApi } from "../../api";
import { PaymentSummary, Consignment } from "../../types";
import { Badge } from "../../components/common/Badge";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";
import { StatCard } from "../../components/common/StatCard";
import {
  ShoppingCart,
  Boxes,
  DollarSign,
  CreditCard,
  ArrowRight,
  Send,
} from "lucide-react";
import { formatCurrency, formatDate } from "../../utils/formatters";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

export const ConsigneeDashboard: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [consignments, setConsignments] = useState<Consignment[]>([]);
  const [paymentSummary, setPaymentSummary] = useState<PaymentSummary | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [cRes, pRes] = await Promise.all([
        consignmentsApi.getConsignments({ consigneeId: user?.id }),
        paymentsApi.getSummary(),
      ]);

      if (cRes.success && cRes.data) setConsignments(cRes.data);
      if (pRes.success && pRes.data) setPaymentSummary(pRes.data);
    } catch (err) {
      console.error("Consignee dashboard error", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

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

  const pendingRequests = consignments.filter((c) => c.status === "REQUESTED");
  const activeConsignments = consignments.filter((c) => c.status === "ACCEPTED");

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-black text-foreground tracking-tight">
            Consignee Portal
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Request products from consignors, track accepted inventory, and monitor cash payments.
          </p>
        </div>

        <Link
          to="/consignee/browse"
          className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold shadow-lg transition flex items-center gap-1.5"
        >
          <ShoppingCart className="w-4 h-4" /> Request Products
        </Link>
      </div>

      {/* Primary KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <StatCard
          title="Pending Requests"
          value={pendingRequests.length}
          icon={Send}
          color="amber"
          description="Awaiting consignor acceptance"
        />
        <StatCard
          title="Active Consignments"
          value={activeConsignments.length}
          icon={Boxes}
          color="indigo"
          description="Accepted inventory on hand"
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
                Accepted consignment value vs cash paid - advances reduce your balance.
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
                Total Consigned Goods Value
              </span>
              <span className="text-xl font-black text-indigo-400 mt-1 block">
                {formatCurrency(paymentSummary.totalConsignedValue)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Recent Consignments */}
      <div className="rounded-3xl bg-card border border-border p-6 flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-base font-bold text-card-foreground flex items-center gap-2">
            <Boxes className="w-5 h-5 text-primary" /> My Consignment Batches
          </h3>
          <Link to="/consignee/inventory" className="text-xs text-primary hover:opacity-80 font-bold flex items-center gap-1">
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left text-xs">
            <thead className="text-muted-foreground uppercase tracking-wider text-[10px] bg-muted/50">
              <tr>
                <th className="p-3 rounded-l-xl">Batch Code</th>
                <th className="p-3">Consignor</th>
                <th className="p-3">Qty</th>
                <th className="p-3">Total Value</th>
                <th className="p-3 rounded-r-xl">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-card-foreground font-medium">
              {consignments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-muted-foreground text-xs">
                    No consignments yet. Browse the catalog to request products.
                  </td>
                </tr>
              ) : (
                consignments.slice(0, 5).map((csg) => (
                  <tr key={csg.id} className="hover:bg-muted/40 transition">
                    <td className="p-3 font-bold text-primary">{csg.code}</td>
                    <td className="p-3">{csg.consignor ? `${csg.consignor.firstName} ${csg.consignor.lastName}` : 'Consignor'}</td>
                    <td className="p-3">{csg.totalQuantity} items</td>
                    <td className="p-3 font-bold text-card-foreground">{formatCurrency(csg.totalAmount)}</td>
                    <td className="p-3">
                      <Badge status={csg.status} size="sm" />
                    </td>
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