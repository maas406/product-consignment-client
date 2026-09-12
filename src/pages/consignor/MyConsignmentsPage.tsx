import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { consignmentsApi, usersApi, productsApi } from '../../api';
import { Consignment, User, Product, ConsignmentStatus } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Boxes, Plus, Eye, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export const MyConsignmentsPage: React.FC = () => {
  const { user } = useAuth();
  const [consignments, setConsignments] = useState<Consignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'ALL' | 'REQUESTS'>('ALL');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedConsignment, setSelectedConsignment] = useState<Consignment | null>(null);

  const [consignees, setConsignees] = useState<User[]>([]);
  const [myProducts, setMyProducts] = useState<Product[]>([]);

  const [consigneeId, setConsigneeId] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<Array<{ productId: string; quantity: number; unitPrice: number }>>([
    { productId: '', quantity: 1, unitPrice: 0 },
  ]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [cRes, uRes, pRes] = await Promise.all([
        consignmentsApi.getConsignments({ consignorId: user?.id }),
        usersApi.getUsers(),
        productsApi.getProducts({ consignorId: user?.id, status: 'AVAILABLE' }),
      ]);
      if (cRes.success && cRes.data) setConsignments(cRes.data);
      if (uRes.success && uRes.data) {
        setConsignees(uRes.data.filter((u) => u.role === 'CONSIGNEE'));
      }
      if (pRes.success && pRes.data) setMyProducts(pRes.data);
    } catch (err) {
      toast.error('Failed to load consignments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const handleAddItemRow = () => {
    setItems([...items, { productId: '', quantity: 1, unitPrice: 0 }]);
  };

  const handleProductSelect = (index: number, productId: string) => {
    const prod = myProducts.find((p) => p.id === productId);
    const updated = [...items];
    updated[index] = {
      productId,
      quantity: 1,
      unitPrice: prod ? prod.unitPrice : 0,
    };
    setItems(updated);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consigneeId) {
      toast.error('Select a consignee retailer');
      return;
    }
    const validItems = items.filter((i) => i.productId && i.quantity > 0);
    if (validItems.length === 0) {
      toast.error('Add at least one product');
      return;
    }

    try {
      await consignmentsApi.createConsignment({ consigneeId, notes, items: validItems });
      toast.success('Consignment dispatched to retailer!');
      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to dispatch');
    }
  };

  const handleUpdateStatus = async (id: string, status: ConsignmentStatus) => {
    try {
      await consignmentsApi.updateStatus(id, status);
      toast.success(`Consignment status updated to ${status}`);
      if (selectedConsignment?.id === id) setSelectedConsignment(null);
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update consignment');
    }
  };

  const requestedCount = consignments.filter((c) => c.status === 'REQUESTED').length;
  const filteredConsignments =
    activeTab === 'REQUESTS'
      ? consignments.filter((c) => c.status === 'REQUESTED')
      : consignments;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-foreground">Consignments & Product Requests</h1>
          <p className="text-xs text-muted-foreground mt-1">
            Review incoming product requests from Consignees, accept and handover stock, or dispatch consignment batches.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold shadow-lg transition flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Dispatch Consignment Batch
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 border-b border-border pb-3">
        <button
          onClick={() => setActiveTab('ALL')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'ALL'
              ? 'bg-primary text-primary-foreground'
              : 'bg-input text-muted-foreground hover:text-foreground'
          }`}
        >
          All Consignments ({consignments.length})
        </button>
        <button
          onClick={() => setActiveTab('REQUESTS')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'REQUESTS'
              ? 'bg-primary text-primary-foreground'
              : 'bg-input text-muted-foreground hover:text-foreground'
          }`}
        >
          <Clock className="w-3.5 h-3.5" /> Incoming Requests ({requestedCount})
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading consignments..." />
      ) : (
        <div className="rounded-3xl bg-card border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-muted-foreground uppercase tracking-wider text-[10px] bg-muted/50 border-b border-border">
                <tr>
                  <th className="p-4">Batch Code</th>
                  <th className="p-4">Retail Consignee</th>
                  <th className="p-4">Total Qty</th>
                  <th className="p-4">Total Value</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-card-foreground font-medium">
                {filteredConsignments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground text-xs">
                      No consignments match the criteria.
                    </td>
                  </tr>
                ) : (
                  filteredConsignments.map((csg) => (
                    <tr key={csg.id} className="hover:bg-muted/40 transition">
                      <td className="p-4 font-extrabold text-primary">{csg.code}</td>
                      <td className="p-4">
                        {csg.consignee ? `${csg.consignee.firstName} ${csg.consignee.lastName}` : 'Consignee'}
                      </td>
                      <td className="p-4 font-bold text-card-foreground">{csg.totalQuantity} items</td>
                      <td className="p-4 font-bold text-emerald-500">{formatCurrency(csg.totalAmount)}</td>
                      <td className="p-4">
                        <Badge status={csg.status} size="sm" />
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedConsignment(csg)}
                            className="p-2 rounded-xl bg-secondary text-secondary-foreground hover:bg-secondary/80 transition"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {csg.status === 'REQUESTED' && (
                            <>
                              <button
                                onClick={() => handleUpdateStatus(csg.id, 'ACCEPTED')}
                                className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 font-bold text-xs flex items-center gap-1 transition"
                                title="Accept & Handover Stock"
                              >
                                <CheckCircle2 className="w-4 h-4" /> Accept & Handover
                              </button>
                              <button
                                onClick={() => handleUpdateStatus(csg.id, 'REJECTED')}
                                className="p-2 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20 transition"
                                title="Reject Request"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            </>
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
      )}

      {/* Dispatch Modal */}
      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Dispatch Consignment Batch"
          maxWidth="2xl"
        >
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Select Consignee Retailer *</label>
              <select
                required
                value={consigneeId}
                onChange={(e) => setConsigneeId(e.target.value)}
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
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-muted-foreground">Items to Consign</label>
                <button
                  type="button"
                  onClick={handleAddItemRow}
                  className="text-xs text-primary font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Row
                </button>
              </div>

              <div className="space-y-3">
                {items.map((row, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-input border border-border">
                    <div className="flex-1">
                      <select
                        required
                        value={row.productId}
                        onChange={(e) => handleProductSelect(idx, e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-card border border-border text-foreground text-xs"
                      >
                        <option value="">Select Product</option>
                        {myProducts.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({formatCurrency(p.unitPrice)})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="w-24">
                      <input
                        type="number"
                        min="1"
                        required
                        value={row.quantity}
                        onChange={(e) => {
                          const updated = [...items];
                          updated[idx].quantity = Number(e.target.value);
                          setItems(updated);
                        }}
                        className="w-full px-3 py-2 rounded-lg bg-card border border-border text-foreground text-xs"
                      />
                    </div>

                    <div className="w-28 text-right font-bold text-emerald-500 text-xs">
                      {formatCurrency(row.quantity * row.unitPrice)}
                    </div>
                  </div>
                ))}
              </div>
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
                className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold shadow-lg"
              >
                Dispatch Batch
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* View Modal */}
      {selectedConsignment && (
        <Modal
          isOpen={!!selectedConsignment}
          onClose={() => setSelectedConsignment(null)}
          title={`Consignment ${selectedConsignment.code}`}
          maxWidth="2xl"
        >
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-input border border-border space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Consignee:</span>
                <span className="font-bold text-popover-foreground">
                  {selectedConsignment.consignee?.firstName} {selectedConsignment.consignee?.lastName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status:</span>
                <Badge status={selectedConsignment.status} />
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Amount:</span>
                <span className="font-bold text-emerald-500">{formatCurrency(selectedConsignment.totalAmount)}</span>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-popover-foreground mb-2">Consigned Products</h4>
              <div className="space-y-2">
                {selectedConsignment.items?.map((it) => (
                  <div key={it.id} className="p-3 rounded-xl bg-input border border-border flex justify-between">
                    <div>
                      <p className="font-bold text-popover-foreground">{it.product?.name}</p>
                      <p className="text-[10px] text-muted-foreground">Qty: {it.quantity}</p>
                    </div>
                    <p className="font-bold text-emerald-500">{formatCurrency(it.quantity * it.unitPrice)}</p>
                  </div>
                ))}
              </div>
            </div>

            {selectedConsignment.status === 'REQUESTED' && (
              <div className="pt-3 flex justify-end gap-3">
                <button
                  onClick={() => handleUpdateStatus(selectedConsignment.id, 'ACCEPTED')}
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 text-white font-bold text-xs"
                >
                  Accept & Handover Stock
                </button>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};
