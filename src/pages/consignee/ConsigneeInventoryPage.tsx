import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { consignmentsApi } from '../../api';
import { Consignment } from '../../types';
import { Badge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Boxes } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import toast from 'react-hot-toast';

export const ConsigneeInventoryPage: React.FC = () => {
  const { user } = useAuth();
  const [consignments, setConsignments] = useState<Consignment[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const cRes = await consignmentsApi.getConsignments({ consigneeId: user?.id });
      if (cRes.success && cRes.data) setConsignments(cRes.data);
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
          Track products requested from suppliers and active inventory available for point of sale.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading assigned stock..." />
      ) : (
        <div className="space-y-6">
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
                    <th className="p-4">Value</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-card-foreground font-medium">
                  {consignments.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-muted-foreground text-xs">
                        No consignment batches found. Browse the catalog to send product requests to suppliers!
                      </td>
                    </tr>
                  ) : (
                    consignments.map((csg) => (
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
