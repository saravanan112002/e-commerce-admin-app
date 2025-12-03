import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { fetchProducts, deleteProduct, setSelectedProduct } from '@/redux/slices/productAdminSlice';
import { Product, getImageUrl } from '@/api/adminApi';
import DataTable from '@/components/tables/DataTable';
import ProductModal from './ProductModal';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Star, Package } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';

const ProductsPage = () => {
  const dispatch = useAppDispatch();
  const { products, isLoading, currentPage, totalPages } = useAppSelector((state) => state.products);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchProducts(1));
  }, [dispatch]);

  const handleEdit = (product: Product) => {
    dispatch(setSelectedProduct(product));
    setModalOpen(true);
  };

  const handleDelete = async (product: Product) => {
    if (window.confirm('Are you sure you want to delete this product? This will also delete the associated image.')) {
      await dispatch(deleteProduct({ id: product.id, imagePath: product.image }));
      toast({ title: 'Product deleted successfully' });
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Product',
      render: (product: Product) => (
        <div className="flex items-center gap-3">
          <img
            src={getImageUrl(product.image)}
            alt={product.name}
            className="h-10 w-10 rounded-lg object-cover bg-muted"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=100&q=80';
            }}
          />
          <div className="flex flex-col">
            <span className="font-medium">{product.name}</span>
            <div className="flex gap-1">
              {product.featured && (
                <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
              )}
              {!product.inStock && (
                <Badge variant="destructive" className="text-xs py-0 px-1">Out of Stock</Badge>
              )}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (product: Product) => <Badge variant="secondary">{product.category}</Badge>,
    },
    { key: 'price', header: 'Price', render: (product: Product) => `$${product.price.toFixed(2)}` },
    {
      key: 'stock',
      header: 'Stock',
      render: (product: Product) => (
        <div className="flex items-center gap-1">
          <Package className="h-4 w-4 text-muted-foreground" />
          <span className={product.stock < 10 ? 'text-destructive font-medium' : ''}>{product.stock}</span>
        </div>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (product: Product) => (
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" onClick={() => handleEdit(product)}>
            <Edit className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => handleDelete(product)}>
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Products</h1>
          <p className="text-muted-foreground">Manage your product inventory</p>
        </div>
        <Button onClick={() => { dispatch(setSelectedProduct(null)); setModalOpen(true); }}>
          <Plus className="mr-2 h-4 w-4" /> Add Product
        </Button>
      </div>

      <DataTable
        data={products}
        columns={columns}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={(page) => dispatch(fetchProducts(page))}
        isLoading={isLoading}
      />

      <ProductModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
};

export default ProductsPage;
