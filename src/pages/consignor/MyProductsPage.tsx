import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { productsApi } from '../../api';
import { Product } from '../../types';
import { Badge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Plus, Tag, Trash2, Package } from 'lucide-react';
import { formatCurrency, getImageUrl } from '../../utils/formatters';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export const MyProductsPage: React.FC = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await productsApi.getProducts({ consignorId: user?.id });
      if (res.success && res.data) {
        setProducts(res.data);
      }
    } catch (err) {
      toast.error('Failed to load your product list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchProducts();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await productsApi.deleteProduct(id);
      toast.success('Product deleted');
      fetchProducts();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-foreground">My Consignment Products</h1>
          <p className="text-xs text-muted-foreground mt-1">
            Manage your supplied products, inventory quantities, and pricing.
          </p>
        </div>

        <Link
          to="/consignor/products/new"
          className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold shadow-lg transition flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Product
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your products..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.length === 0 ? (
            <div className="col-span-full p-12 text-center text-muted-foreground text-xs bg-card border border-border rounded-3xl">
              You haven't registered any products yet. Click "Add Product" to get started.
            </div>
          ) : (
            products.map((prod) => {
              const primaryImage = prod.images?.find((img) => img.isPrimary)?.url || prod.images?.[0]?.url;
              const productCategories = prod.categories || (prod.category ? [prod.category] : []);
              return (
                <div
                  key={prod.id}
                  className="rounded-3xl bg-card border border-border overflow-hidden hover:border-primary/40 transition flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-44 w-full bg-muted flex items-center justify-center overflow-hidden">
                      {primaryImage ? (
                        <img
                          src={getImageUrl(primaryImage)}
                          alt={prod.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center text-muted-foreground">
                          <Package className="w-10 h-10 stroke-1" />
                          <span className="text-[10px] mt-1 font-semibold">No Image Uploaded</span>
                        </div>
                      )}
                      <div className="absolute top-3 left-3">
                        <Badge status={prod.status} size="sm" />
                      </div>
                      {prod.sku && (
                        <div className="absolute top-3 right-3 px-2 py-1 rounded-lg bg-card/80 backdrop-blur-md text-[10px] font-mono text-card-foreground border border-border">
                          SKU: {prod.sku}
                        </div>
                      )}
                    </div>

                    <div className="p-5 space-y-3">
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
                      <p className="text-xs text-muted-foreground line-clamp-2">{prod.description || 'No description'}</p>

                      <div className="grid grid-cols-2 gap-2 pt-3 border-t border-border text-xs">
                        <div>
                          <span className="text-[10px] text-muted-foreground font-medium">Unit Price</span>
                          <p className="font-extrabold text-card-foreground">{formatCurrency(prod.unitPrice)}</p>
                        </div>
                        <div>
                          <span className="text-[10px] text-muted-foreground font-medium">In Stock</span>
                          <p className="font-extrabold text-emerald-500">{prod.quantity} units</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-0 flex items-center justify-end">
                    <button
                      onClick={() => handleDelete(prod.id)}
                      className="p-2 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20 transition"
                      title="Delete Product"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
