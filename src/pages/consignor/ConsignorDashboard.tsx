import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { productsApi, consignmentsApi, salesApi, paymentsApi } from '../../api';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Package, Boxes, DollarSign, Plus, ArrowRight, CreditCard, Clock } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Link } from 'react-router-dom';
import { PaymentSummary } from '../../types';

export const ConsignorDashboard: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [productsCount, setProductsCount] = useState(0);
  const [consignments, setConsignments] = useState<any[]>([]);
  const [sales, setSales] = useState<any[]>([]);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [paymentSummary, setPaymentSummary] = useState<PaymentSummary | null>(null);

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

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [prodRes, csgRes, saleRes, pRes] = await Promise.all([
          productsApi.getProducts({ consignorId: user?.id }),
          consignmentsApi.getConsignments({ consignorId: user?.id }),
          salesApi.getSales(),
          paymentsApi.getSummary(),
        ]);

        if (prodRes.success && prodRes.data) setProductsCount(prodRes.data.length);
        if (csgRes.success && csgRes.data) setConsignments(csgRes.data);
        if (saleRes.success && saleRes.data) {
          setSales(saleRes.data);
          // Calculate earnings for this consignor
          const sum = saleRes.data.reduce((acc: number, s: any) => acc + Number(s.consignorEarnings || 0), 0);
          setTotalEarnings(sum);
        }
        if (pRes.success && pRes.data) {
          setPaymentSummary(pRes.data);
        }
      } catch (err) {
        console.error('Error fetching consignor dashboard', err);
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchData();
  }, [user]);

  if (loading) return <LoadingSpinner fullPage label="Loading Consignor Dashboard..." />;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-black text-foreground tracking-tight">Consignor Portal</h1>
          <p className="text-xs text-muted-foreground mt-1">Track your supplied products, active consignments, and earnings.</p>
        </div>

        <Link
          to="/consignor/products/new"
          className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold shadow-lg transition flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Product to Catalog
        </Link>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <StatCard
          title="Consigned Batches"
          value={consignments.length}
          icon={Boxes}
          color="indigo"
          description="Active & completed dispatches"
        />
        <StatCard
          title="Supplied Products"
          value={productsCount}
          icon={Package}
          color="violet"
          description="Total items registered in store"
        />
      </div>

      {/* Financial Overview */}
      {paymentSummary && (
        <div className="p-6 rounded-3xl bg-card border border-border space-y-4">
          <h3 className="text-sm font-bold text-card-foreground flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-500" /> Financial Overview
          </h3>
          <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/40 border border-border">
            <span className="text-xs font-bold text-card-foreground">Overall Settlement Status:</span>
            {getStatusBadge(paymentSummary.paymentStatus)}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-muted/40 border border-border">
              <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                Total Earnings (Your Share)
              </span>
              <span className="text-xl font-black text-emerald-500 mt-1 block">
                {formatCurrency(paymentSummary.totalSalesValue)}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-muted/40 border border-border">
              <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                Total Cash Received
              </span>
              <span className="text-xl font-black text-blue-500 mt-1 block">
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
          </div>
        </div>
      )}

      {/* Recent Dispatches & Sales */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Consignment Batches */}
        <div className="rounded-3xl bg-card border border-border p-6 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-bold text-card-foreground flex items-center gap-2">
              <Boxes className="w-5 h-5 text-primary" /> My Sent Consignments
            </h3>
            <Link to="/consignor/consignments" className="text-xs text-primary hover:opacity-80 font-bold flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-xs">
              <thead className="text-muted-foreground uppercase tracking-wider text-[10px] bg-muted/50">
                <tr>
                  <th className="p-3 rounded-l-xl">Batch Code</th>
                  <th className="p-3">Qty</th>
                  <th className="p-3">Total Value</th>
                  <th className="p-3 rounded-r-xl">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-card-foreground font-medium">
                {consignments.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-6 text-center text-muted-foreground text-xs">
                      No consignments created yet
                    </td>
                  </tr>
                ) : (
                  consignments.slice(0, 5).map((csg) => (
                    <tr key={csg.id} className="hover:bg-muted/40 transition">
                      <td className="p-3 font-bold text-primary">{csg.code}</td>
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

        {/* Product Sales Earnings */}
        <div className="rounded-3xl bg-card border border-border p-6 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-bold text-card-foreground flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-500" /> Recent Product Sales
            </h3>
            <Link to="/consignor/payments" className="text-xs text-primary hover:opacity-80 font-bold flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-xs">
              <thead className="text-muted-foreground uppercase tracking-wider text-[10px] bg-muted/50">
                <tr>
                  <th className="p-3 rounded-l-xl">Receipt</th>
                  <th className="p-3">Sale Total</th>
                  <th className="p-3">Your Share</th>
                  <th className="p-3 rounded-r-xl">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-card-foreground font-medium">
                {sales.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-6 text-center text-muted-foreground text-xs">
                      No sales reported yet
                    </td>
                  </tr>
                ) : (
                  sales.slice(0, 5).map((sale) => (
                    <tr key={sale.id} className="hover:bg-muted/40 transition">
                      <td className="p-3 font-bold text-primary">{sale.receiptNumber}</td>
                      <td className="p-3 text-card-foreground font-bold">{formatCurrency(sale.totalAmount)}</td>
                      <td className="p-3 text-emerald-500 font-bold">{formatCurrency(sale.consignorEarnings)}</td>
                      <td className="p-3 text-muted-foreground text-[11px]">{formatDate(sale.createdAt)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
