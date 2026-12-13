import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { consignmentsApi } from '../../api';
import { Consignment } from '../../types';
import { Badge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Clock, CheckCircle2, XCircle, Send } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export const ConsigneeRequestsPage: React.FC = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<Consignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'PENDING' | 'ALL'>('PENDING');

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await consignmentsApi.getConsignments({ consigneeId: user?.id });
      if (res.success && res.data) setRequests(res.data);
    } catch (err) {
      toast.error('Failed to load your product requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const pendingRequests = requests.filter((c) => c.status === 'REQUESTED');
  const filtered =
    activeTab === 'PENDING'
      ? pendingRequests
      : requests.filter((c) => c.status !== 'REQUESTED');

  const statusHint = (status: string) => {
    switch (status) {
      case 'REQUESTED':
        return (
          <span className="text-[10px] text-muted-foreground flex items-center gap-1">
            <Clock className="w-3 h-3" /> Awaiting consignor acceptance
          </span>
        );
      case 'ACCEPTED':
        return (
          <span className="text-[10px] text-emerald-600 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Accepted & handed over
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="text-[10px] text-emerald-600 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Completed
          </span>
        );
      case 'REJECTED':
        return (
          <span className="text-[10px] text-rose-500 flex items-center gap-1">
            <XCircle className="w-3 h-3" /> Declined by consignor
          </span>
        );
      default:
        return null;
    }
  };

  if (loading) return <LoadingSpinner fullPage label="Loading your requests..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-foreground">My Product Requests</h1>
        <p className="text-xs text-muted-foreground mt-1">
          Track consignment requests you have sent to consignors and their acceptance status.
        </p>
      </div>

      <div className="flex items-center gap-3 border-b border-border pb-3">
        <button
          onClick={() => setActiveTab('PENDING')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'PENDING'
              ? 'bg-primary text-primary-foreground'
              : 'bg-input text-muted-foreground hover:text-foreground'
          }`}
        >
          Pending Requests ({pendingRequests.length})
        </button>
        <button
          onClick={() => setActiveTab('ALL')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'ALL'
              ? 'bg-primary text-primary-foreground'
              : 'bg-input text-muted-foreground hover:text-foreground'
          }`}
        >
          History ({requests.length - pendingRequests.length})
        </button>
      </div>

      <div className="rounded-3xl bg-card border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-muted-foreground uppercase tracking-wider text-[10px] bg-muted/50 border-b border-border">
              <tr>
                <th className="p-4">Request Code</th>
                <th className="p-4">Consignor</th>
                <th className="p-4">Total Qty</th>
                <th className="p-4">Total Value</th>
                <th className="p-4">Status</th>
                <th className="p-4">Requested On</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-card-foreground font-medium">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground text-xs">
                    {activeTab === 'PENDING'
                      ? 'No pending requests. Browse the catalog to request products from consignors.'
                      : 'No historical requests yet.'}
                  </td>
                </tr>
              ) : (
                filtered.map((csg) => (
                  <tr key={csg.id} className="hover:bg-muted/40 transition">
                    <td className="p-4 font-extrabold text-primary">{csg.code}</td>
                    <td className="p-4">
                      {csg.consignor ? `${csg.consignor.firstName} ${csg.consignor.lastName}` : 'Consignor'}
                    </td>
                    <td className="p-4 font-bold text-card-foreground">{csg.totalQuantity} items</td>
                    <td className="p-4 font-bold text-emerald-500">{formatCurrency(csg.totalAmount)}</td>
                    <td className="p-4">
                      <div className="flex flex-col gap-1">
                        <Badge status={csg.status} size="sm" />
                        {statusHint(csg.status)}
                      </div>
                    </td>
                    <td className="p-4 text-muted-foreground text-[11px]">{formatDate(csg.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex justify-center">
        <Link
          to="/consignee/browse"
          className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold shadow-lg transition flex items-center gap-2"
        >
          <Send className="w-4 h-4" /> Request More Products
        </Link>
      </div>
    </div>
  );
};