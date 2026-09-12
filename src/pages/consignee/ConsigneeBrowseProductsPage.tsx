import React, { useState, useEffect } from 'react';
import { productsApi, categoriesApi, consignmentsApi, usersApi } from '../../api';
import { Product, Category, User } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Modal } from '../../components/common/Modal';
import { Search, Tag, Send, Package, UserCheck, Filter } from 'lucide-react';
import { formatCurrency, getImageUrl } from '../../utils/formatters';
import toast from 'react-hot-toast';

export const ConsigneeBrowseProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [consignors, setConsignors] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedConsignor, setSelectedConsignor] = useState('');

  // Request modal state
  const [requestProduct, setRequestProduct] = useState<Product | null>(null);
  const [requestedQty, setRequestedQty] = useState(1);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes, userRes] = await Promise.all([
        productsApi.getProducts({
          status: 'AVAILABLE',
          categoryId: selectedCategory || undefined,
          consignorId: selectedConsignor || undefined,
          search: search || undefined,
        }),
        categoriesApi.getCategories(),
        usersApi.getUsers(),
      ]);

      if (prodRes.success && prodRes.data) setProducts(prodRes.data);
      if (catRes.success && catRes.data) setCategories(catRes.data);
      if (userRes.success && userRes.data) {
        setConsignors(userRes.data.filter((u) => u.role === 'CONSIGNOR'));
      }
    } catch (err) {
      toast.error('Failed to load products for browsing');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, selectedCategory, selectedConsignor]);

  const handleOpenRequestModal = (product: Product) => {
    setRequestProduct(product);
    setRequestedQty(1);
    setNotes('');
  };

  const handleSendRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestProduct) return;
    if (requestedQty <= 0) {
      toast.error('Requested quantity must be at least 1');
      return;
    }

    setSubmitting(true);
    try {
      await consignmentsApi.requestConsignment({
        consignorId: requestProduct.consignorId,
        notes,
        items: [
          {
            productId: requestProduct.id,
            quantity: requestedQty,
          },
        ],
      });

      toast.success(`Consignment request sent to ${requestProduct.consignor?.firstName || 'Consignor'}!`);
      setRequestProduct(null);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit consignment request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-foreground">Browse Consignor Catalog</h1>
        <p className="text-xs text-muted-foreground mt-1">
          Explore products offered by suppliers and send consignment requests to sell them in your store.
        </p>
      </div>

      {/* Toolbar & Filters */}
      <div className="p-4 rounded-2xl bg-card border border-border flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, SKU..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-input border border-border text-foreground text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          {/* Consignor Filter */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <UserCheck className="w-4 h-4 text-primary shrink-0" />
            <select
              value={selectedConsignor}
              onChange={(e) => setSelectedConsignor(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-input border border-border text-xs font-semibold text-foreground focus:outline-none w-full sm:w-auto"
            >
              <option value="">All Consignors (Suppliers)</option>
              {consignors.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.firstName} {c.lastName}
                </option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-muted-foreground shrink-0" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-input border border-border text-xs font-semibold text-foreground focus:outline-none w-full sm:w-auto"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <LoadingSpinner label="Loading products..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.length === 0 ? (
            <div className="col-span-full p-12 text-center text-muted-foreground text-xs bg-card border border-border rounded-3xl">
              No products found in the catalog matching your criteria.
            </div>
          ) : (
            products.map((prod) => {
              const primaryImg = prod.images?.[0]?.url;
              const productCategories = prod.categories || (prod.category ? [prod.category] : []);
              return (
                <div
                  key={prod.id}
                  className="rounded-3xl bg-card border border-border overflow-hidden flex flex-col justify-between hover:border-primary/40 transition group"
                >
                  <div>
                    {/* Image or Fallback */}
                    <div className="relative h-44 w-full bg-muted flex items-center justify-center overflow-hidden">
                      {primaryImg ? (
                        <img
                          src={getImageUrl(primaryImg)}
                          alt={prod.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center text-muted-foreground">
                          <Package className="w-10 h-10 stroke-1" />
                          <span className="text-[10px] mt-1 font-semibold">No Image Provided</span>
                        </div>
                      )}
                      {prod.sku && (
                        <div className="absolute top-3 right-3 px-2 py-1 rounded-lg bg-card/80 backdrop-blur-md text-[10px] font-mono text-card-foreground border border-border">
                          SKU: {prod.sku}
                        </div>
                      )}
                    </div>

                    <div className="p-5 space-y-3">
                      {/* Categories Badges */}
                      <div className="flex flex-wrap gap-1.5">
                        {productCategories.length === 0 ? (
                          <span className="px-2 py-0.5 rounded-md bg-input border border-border text-[9px] font-bold text-muted-foreground">
                            General
                          </span>
                        ) : (
                          productCategories.map((c) => (
                            <span
                              key={c.id}
                              className="px-2 py-0.5 rounded-md bg-primary/10 border border-primary/20 text-[9px] font-bold text-primary flex items-center gap-1"
                            >
                              <Tag className="w-2.5 h-2.5" /> {c.name}
                            </span>
                          ))
                        )}
                      </div>

                      <h3 className="text-base font-bold text-card-foreground leading-snug">{prod.name}</h3>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {prod.description || 'No description provided.'}
                      </p>

                      <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
                        <div>
                          <span className="text-[10px] text-muted-foreground font-medium block">Price</span>
                          <span className="font-extrabold text-card-foreground text-sm">
                            {formatCurrency(prod.unitPrice)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-muted-foreground font-medium block">Available Stock</span>
                          <span className="font-extrabold text-emerald-500">{prod.quantity} units</span>
                        </div>
                      </div>

                      <div className="text-[11px] text-muted-foreground flex items-center gap-1.5 pt-1">
                        <UserCheck className="w-3.5 h-3.5 text-primary" />
                        <span>Supplier: {prod.consignor ? `${prod.consignor.firstName} ${prod.consignor.lastName}` : 'Consignor'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-0">
                    <button
                      onClick={() => handleOpenRequestModal(prod)}
                      className="w-full py-2.5 px-4 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold shadow-md transition flex items-center justify-center gap-2"
                    >
                      <Send className="w-3.5 h-3.5" /> Request to Sell
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Product Request Modal */}
      {requestProduct && (
        <Modal
          isOpen={!!requestProduct}
          onClose={() => setRequestProduct(null)}
          title={`Request Consignment: ${requestProduct.name}`}
        >
          <form onSubmit={handleSendRequest} className="space-y-4">
            <div className="p-4 rounded-2xl bg-input border border-border space-y-2 text-xs">
              <p className="font-bold text-popover-foreground">Product Information</p>
              <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                <span>Unit Price: <strong className="text-popover-foreground">{formatCurrency(requestProduct.unitPrice)}</strong></span>
                <span>In Stock: <strong className="text-emerald-500">{requestProduct.quantity} units</strong></span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Requested Quantity *
              </label>
              <input
                type="number"
                min="1"
                max={requestProduct.quantity}
                required
                value={requestedQty}
                onChange={(e) => setRequestedQty(Number(e.target.value))}
                className="w-full px-4 py-3 rounded-xl bg-input border border-border text-foreground text-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Note for Consignor (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Requested delivery timeframe or notes..."
                className="w-full px-4 py-3 rounded-xl bg-input border border-border text-foreground text-xs focus:outline-none"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setRequestProduct(null)}
                className="px-4 py-2.5 rounded-xl bg-secondary border border-border text-xs font-semibold text-secondary-foreground"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold shadow-lg disabled:opacity-50 flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Submit Consignment Request
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
