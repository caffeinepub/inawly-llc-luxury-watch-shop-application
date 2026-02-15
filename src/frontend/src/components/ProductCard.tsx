import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart } from 'lucide-react';
import type { WatchProduct } from '../backend';
import { useAddToCart } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { toast } from 'sonner';
import { useState } from 'react';
import ProductDetailModal from './ProductDetailModal';

interface ProductCardProps {
  product: WatchProduct;
}

export default function ProductCard({ product }: ProductCardProps) {
  const addToCart = useAddToCart();
  const { identity } = useInternetIdentity();
  const [showDetail, setShowDetail] = useState(false);

  const isAuthenticated = !!identity;
  const imageUrl = product.images[0]?.url.getDirectURL() || '/assets/generated/luxury-watch-1.dim_800x800.jpg';

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      return;
    }

    try {
      await addToCart.mutateAsync({
        productId: product.id,
        quantity: BigInt(1),
      });
      toast.success('Added to cart');
    } catch (error) {
      toast.error('Failed to add to cart');
    }
  };

  return (
    <>
      <Card 
        className="group overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
        onClick={() => setShowDetail(true)}
      >
        <div className="aspect-square overflow-hidden bg-muted">
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <p className="text-sm text-muted-foreground mb-1">{product.brand}</p>
              <h3 className="font-semibold text-lg leading-tight">{product.name}</h3>
            </div>
            {product.featured && (
              <Badge variant="secondary" className="ml-2">Featured</Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{product.description}</p>
          <div className="flex items-center justify-between">
            <p className="text-2xl font-bold">${(Number(product.priceCents) / 100).toLocaleString()}</p>
            <Button
              size="icon"
              onClick={handleAddToCart}
              disabled={addToCart.isPending}
            >
              <ShoppingCart className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {showDetail && (
        <ProductDetailModal
          product={product}
          open={showDetail}
          onClose={() => setShowDetail(false)}
        />
      )}
    </>
  );
}
