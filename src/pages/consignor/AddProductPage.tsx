import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { productsApi, categoriesApi } from '../../api';
import { Category } from '../../types';
import { ArrowLeft, Package, CheckSquare, Square } from 'lucide-react';
import toast from 'react-hot-toast';

export const AddProductPage: React.FC = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    unitPrice: '',
    sku: '',
    quantity: '1',
  });

  useEffect(() => {
    categoriesApi.getCategories().then((res) => {
      if (res.success && res.data) setCategories(res.data);
    });
  }, []);

  const toggleCategory = (id: string) => {
    if (selectedCategoryIds.includes(id)) {
      setSelectedCategoryIds(selectedCategoryIds.filter((cId) => cId !== id));
    } else {
      setSelectedCategoryIds([...selectedCategoryIds, id]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.unitPrice) {
      toast.error('Please complete all required fields: Product Title and Unit Price');
      return;
    }

    setLoading(true);
    const data = new FormData();
    data.append('name', formData.name.trim());
    data.append('unitPrice', formData.unitPrice);
    if (formData.description) data.append('description', formData.description);
    if (formData.sku) data.append('sku', formData.sku);
    if (formData.quantity) data.append('quantity', formData.quantity);

    if (selectedCategoryIds.length > 0) {
      data.append('categoryIds', selectedCategoryIds.join(','));
      data.append('categoryId', selectedCategoryIds[0]);
    }

    if (imageFile) {
      data.append('image', imageFile);
    }

    try {
      await productsApi.createProduct(data);
      toast.success('Product created successfully!');
      navigate('/consignor/products');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Products
      </button>

      <div className="p-8 rounded-3xl bg-card border border-border space-y-6">
        <div>
          <h1 className="text-xl font-bold text-card-foreground flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" /> Add New Consignment Product
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Enter product details to add to your supply inventory. SKU and images are optional.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Product Title *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Leather Handbag"
                className="w-full px-4 py-3 rounded-xl bg-input border border-border text-foreground text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">SKU Code (Optional)</label>
              <input
                type="text"
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                placeholder="Leave empty to auto-generate SKU"
                className="w-full px-4 py-3 rounded-xl bg-input border border-border text-foreground text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          {/* Multiple Categories Selection */}
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-2">
              Select Categories (Select one or more)
            </label>
            {categories.length === 0 ? (
              <p className="text-xs text-muted-foreground italic">
                No categories created yet. You can create categories in the Categories page.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2.5">
                {categories.map((c) => {
                  const isSelected = selectedCategoryIds.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleCategory(c.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-2 cursor-pointer ${
                        isSelected
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-input text-muted-foreground border-border hover:border-primary/50'
                      }`}
                    >
                      {isSelected ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                      {c.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Unit Price (₦) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.unitPrice}
                onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })}
                placeholder="15000.00"
                className="w-full px-4 py-3 rounded-xl bg-input border border-border text-foreground text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">Initial Stock Quantity</label>
              <input
                type="number"
                min="0"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                placeholder="10"
                className="w-full px-4 py-3 rounded-xl bg-input border border-border text-foreground text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Description (Optional)</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Material details, size, brand, condition..."
              className="w-full px-4 py-3 rounded-xl bg-input border border-border text-foreground text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Product Image (Optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-muted-foreground file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-secondary file:text-secondary-foreground hover:file:bg-secondary/80 cursor-pointer"
            />
          </div>

          <div className="pt-4 border-t border-border flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-5 py-3 rounded-xl bg-secondary border border-border text-xs font-semibold text-secondary-foreground"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold shadow-lg disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Save & Publish Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
