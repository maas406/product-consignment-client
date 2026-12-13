import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { consignmentsApi, paymentsApi } from '../../api';
import { Consignment, PaymentSummary } from '../../types';
import { Badge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Boxes } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import toast from 'react-hot-toast';

export const ConsigneeInventoryPage: React.FC = () => {
  const { user } = useAuth();
  const [consignments, setConsignments] = useState<Consignment[]>([]);
  const [summary, setSummary] = useState<PaymentSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [cRes, sRes] = await Promise.all([
        consignmentsApi.getConsignments({ consigneeId: user?.id }),
        paymentsApi.getSummary(),
      ]);
      if (cRes.success && cRes.data) setConsignments(cRes.data);
      if (sRes.success && sRes.data) setSummary(sRes.data);
    } catch (err) {
      toast.error('Failed to load assigned inventory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black text-foreground">Assigned Inventory & Requested Batches</h1>
        <p className="text-xs text-muted-foreground mt-1">
          Track products requested from suppliers and active inventory available in your store.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading assigned stock..." />
      ) : (
        <div className="space-y-6">
          {/* Outstanding balance card */}
          {summary && (
            <div className="p-5 rounded-3xl bg-card border border-border grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                  Total Accepted Goods Value
                </span>
                <span className="text-xl font-black text-emerald-500 mt-1 block">
                  {formatCurrency(summary.totalConsignedValue)}
                </span>
              </div>
              <div>
                <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                  Cash Paid
                </span>
                <span className="text-xl font-black text-blue-500 mt-1 block">
                  {formatCurrency(summary.totalCashPaid)}
                </span>
              </div>
              <div>
                <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
                  Outstanding Balance
                </span>
                <span className="text-xl font-black text-amber-500 mt-1 block">
                  {formatCurrency(summary.outstandingBalance)}
                </span>
              </div>
            </div>
          )}

          <div className="rounded-3xl bg-card border border-border p-6 space-y-4">
            <h3 className="text-base font-bold text-card-foreground flex items-center gap-2">
              <Boxes className="w-5 h-5 text-primary" /> Consignment Batches
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-muted-foreground uppercase tracking-wider text-[10px] bg-muted/50 border-b border-border">
                  <tr>
                    <th className="p-4">Batch Code</th>
                    <th className="p-4">Consignor Supplier</th>
                    <th className="p-4">Total Qty</th>
                    <th className="p-4">Total Amount Owed</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-card-foreground font-medium">
                  {consignments.filter((c) => ['ACCEPTED', 'COMPLETED'].includes(c.status)).length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-muted-foreground text-xs">
                        No accepted consignments yet. Browse the catalog to send product requests to suppliers!
                      </td>
                    </tr>
                  ) : (
                    consignments
                      .filter((c) => ['ACCEPTED', 'COMPLETED'].includes(c.status))
                      .map((csg) => (
                        <tr key={csg.id} className="hover:bg-muted/40 transition">
                          <td className="p-4 font-bold text-primary">{csg.code}</td>
                          <td className="p-4">
                            {csg.consignor ? `${csg.consignor.firstName} ${csg.consignor.lastName}` : 'Consignor'}
                          </td>
                          <td className="p-4 font-bold text-foreground">{csg.totalQuantity} items</td>
                          <td className="p-4 font-bold text-emerald-500">{formatCurrency(csg.totalAmount)}</td>
                          <td className="p-4">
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
      )}
    </div>
  );
};
