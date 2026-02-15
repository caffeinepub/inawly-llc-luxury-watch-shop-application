import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ShoppingCart, X } from 'lucide-react';
import type { WatchProduct } from '../backend';
import { useAddToCart } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { toast } from 'sonner';
import { useState } from 'react';

interface ProductDetailModalProps {
  product: WatchProduct;
  open: boolean;
  onClose: () => void;
}

export default function ProductDetailModal({ product, open, onClose }: ProductDetailModalProps) {
  const addToCart = useAddToCart();
  const { identity } = useInternetIdentity();
  const [selectedImage, setSelectedImage] = useState(0);

  const isAuthenticated = !!identity;
  const images = product.images.length > 0 
    ? product.images.map(img => img.url.getDirectURL())
    : ['/assets/generated/luxury-watch-1.dim_800x800.jpg'];

  const handleAddToCart = async () => {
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
      onClose();
    } catch (error) {
      toast.error('Failed to add to cart');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="sr-only">{product.name}</DialogTitle>
        </DialogHeader>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="aspect-square overflow-hidden rounded-lg bg-muted">
              <img
                src={images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`aspect-square overflow-hidden rounded-md border-2 transition-colors ${
                      selectedImage === idx ? 'border-primary' : 'border-transparent'
                    }`}
                  >
                    <img src={img} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div>
              <p className="text-sm text-muted-foreground mb-2">{product.brand}</p>
              <h2 className="text-3xl font-bold mb-2">{product.name}</h2>
              {product.featured && (
                <Badge variant="secondary">Featured</Badge>
              )}
            </div>

            <p className="text-4xl font-bold">${(Number(product.priceCents) / 100).toLocaleString()}</p>

            <Separator />

            <div>
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-muted-foreground">{product.description}</p>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Specifications</h3>
              <p className="text-muted-foreground whitespace-pre-line">{product.specifications}</p>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Material</h3>
              <p className="text-muted-foreground">{product.material}</p>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Collection</h3>
              <p className="text-muted-foreground">{product.collection}</p>
            </div>

            <Button
              size="lg"
              className="w-full"
              onClick={handleAddToCart}
              disabled={addToCart.isPending}
            >
              <ShoppingCart className="mr-2 h-5 w-5" />
              {addToCart.isPending ? 'Adding...' : 'Add to Cart'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
