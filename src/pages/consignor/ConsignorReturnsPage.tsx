import React, { useState, useEffect } from 'react';
import { returnsApi, productsApi } from '../../api';
import { Return, Product, ReturnStatus } from '../../types';
import { Badge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Modal } from '../../components/common/Modal';
import { RotateCcw, Check, X, Plus, TrendingDown } from 'lucide-react';
import { formatDate, formatCurrency } from '../../utils/formatters';
import toast from 'react-hot-toast';

export const ConsignorReturnsPage: React.FC = () => {
  const [returns, setReturns] = useState<Return[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [reason, setReason] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [rRes, pRes] = await Promise.all([
        returnsApi.getReturns(),
        productsApi.getProducts(),
      ]);
      if (rRes.success && rRes.data) setReturns(rRes.data);
      if (pRes.success && pRes.data) setProducts(pRes.data);
    } catch (err) {
      toast.error('Failed to load return requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdateStatus = async (id: string, newStatus: ReturnStatus) => {
    try {
      await returnsApi.updateReturnStatus(id, newStatus);
      toast.success(`Return status set to ${newStatus}`);
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update return status');
    }
  };

  const handleCreateReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId || !reason) {
      toast.error('Select a product and specify return reason');
      return;
    }

    setSubmitting(true);
    try {
      await returnsApi.createReturn({
        productId,
        quantity: Number(quantity),
        reason,
      });
      toast.success('Stock return request recorded!');
      setIsModalOpen(false);
      setProductId('');
      setQuantity('1');
      setReason('');
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit return');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage label="Loading product returns..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-foreground flex items-center gap-2">
            <RotateCcw className="w-6 h-6 text-primary" /> Product Returns & Stock Restocking
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Manage return requests submitted by retail consignees and initiate stock returns.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold shadow-lg transition flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Initiate Stock Return
        </button>
      </div>

      <div className="rounded-3xl bg-card border border-border overflow-hidden">
        {/* Approved/completed return value summary */}
        {(() => {
          const deductedReturns = returns.filter((r) => r.status === 'APPROVED' || r.status === 'COMPLETED');
          if (deductedReturns.length === 0) return null;
          const totalDeducted = deductedReturns.reduce((acc, r) => acc + Number(r.value || 0), 0);
          return (
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-border bg-muted/40">
              <div className="flex items-center gap-2 text-xs font-bold text-card-foreground">
                <TrendingDown className="w-4 h-4 text-amber-500" />
                Returned goods pending to be deducted from consignee balances
              </div>
              <span className="text-xs font-extrabold text-amber-500">
                {formatCurrency(totalDeducted)} deducted ({deductedReturns.length} return{deductedReturns.length === 1 ? '' : 's'})
              </span>
            </div>
          );
        })()}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-muted-foreground uppercase tracking-wider text-[10px] bg-muted/50 border-b border-border">
              <tr>
                <th className="p-4">Return #</th>
                <th className="p-4">Returned By (Consignee)</th>
                <th className="p-4">Product Name</th>
                <th className="p-4">Quantity</th>
                <th className="p-4">Value</th>
                <th className="p-4">Reason</th>
                <th className="p-4">Status</th>
                <th className="p-4">Requested Date</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-card-foreground font-medium">
              {returns.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-muted-foreground text-xs">
                    No product return requests logged.
                  </td>
                </tr>
              ) : (
                returns.map((ret) => (
                  <tr key={ret.id} className="hover:bg-muted/40 transition">
                    <td className="p-4 font-extrabold text-primary">{ret.returnNumber}</td>
                    <td className="p-4 font-bold">
                      {ret.requestedByUser
                        ? `${ret.requestedByUser.firstName} ${ret.requestedByUser.lastName}`
                        : ret.consignment?.consignee
                        ? `${ret.consignment.consignee.firstName} ${ret.consignment.consignee.lastName}`
                        : 'Consignee'}
                    </td>
                    <td className="p-4 font-bold">{ret.product?.name || 'Product'}</td>
                    <td className="p-4 font-extrabold text-foreground">{ret.quantity} pcs</td>
                    <td className="p-4 font-extrabold text-amber-500">{formatCurrency(ret.value || 0)}</td>
                    <td className="p-4 text-muted-foreground">{ret.reason}</td>
                    <td className="p-4">
                      <Badge status={ret.status} size="sm" />
                    </td>
                    <td className="p-4 text-[11px] text-muted-foreground">{formatDate(ret.createdAt)}</td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {ret.status === 'PENDING' && (
                          <>
                            <button
                              onClick={() => handleUpdateStatus(ret.id, 'APPROVED')}
                              className="px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 text-[11px] font-bold transition flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" /> Approve
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(ret.id, 'REJECTED')}
                              className="px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 text-[11px] font-bold transition flex items-center gap-1"
                            >
                              <X className="w-3.5 h-3.5" /> Reject
                            </button>
                          </>
                        )}
                        {ret.status === 'APPROVED' && (
                          <button
                            onClick={() => handleUpdateStatus(ret.id, 'COMPLETED')}
                            className="px-3 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 text-[11px] font-bold transition"
                          >
                            Mark Completed
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Return Modal */}
      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Initiate Product Return / Restock"
        >
          <form onSubmit={handleCreateReturn} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Select Product *
              </label>
              <select
                required
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-input border border-border text-foreground text-xs focus:outline-none"
              >
                <option value="">-- Choose Item --</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (SKU: {p.sku || 'N/A'})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Return Quantity *
              </label>
              <input
                type="number"
                min="1"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-input border border-border text-foreground text-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Reason for Return *
              </label>
              <textarea
                rows={3}
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Unsold stock, defect, customer exchange..."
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
                Submit Return Request
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
