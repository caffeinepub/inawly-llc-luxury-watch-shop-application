import { ReactNode } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Trash2, Minus, Plus } from 'lucide-react';
import { useGetCart, useRemoveFromCart, useAddToCart, useGetAllProducts, useCreateCheckoutSession } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { toast } from 'sonner';
import { useState } from 'react';

interface CartSheetProps {
  children: ReactNode;
}

export default function CartSheet({ children }: CartSheetProps) {
  const { data: cart = [], isLoading: cartLoading } = useGetCart();
  const { data: products = [] } = useGetAllProducts();
  const removeFromCart = useRemoveFromCart();
  const addToCart = useAddToCart();
  const createCheckoutSession = useCreateCheckoutSession();
  const { identity } = useInternetIdentity();
  const [open, setOpen] = useState(false);

  const isAuthenticated = !!identity;

  const cartWithDetails = cart.map(item => {
    const product = products.find(p => p.id === item.productId);
    return { ...item, product };
  }).filter(item => item.product);

  const total = cartWithDetails.reduce((sum, item) => {
    return sum + (Number(item.product!.priceCents) * Number(item.quantity));
  }, 0);

  const handleRemove = async (productId: string) => {
    try {
      await removeFromCart.mutateAsync(productId);
      toast.success('Item removed from cart');
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  const handleUpdateQuantity = async (productId: string, delta: number) => {
    const item = cart.find(i => i.productId === productId);
    if (!item) return;

    const newQuantity = Number(item.quantity) + delta;
    if (newQuantity <= 0) {
      await handleRemove(productId);
      return;
    }

    try {
      await removeFromCart.mutateAsync(productId);
      await addToCart.mutateAsync({ productId, quantity: BigInt(newQuantity) });
    } catch (error) {
      toast.error('Failed to update quantity');
    }
  };

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to checkout');
      return;
    }

    if (cartWithDetails.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    try {
      const items = cartWithDetails.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        priceCents: item.product!.priceCents,
        name: item.product!.name,
        description: item.product!.description
      }));

      const session = await createCheckoutSession.mutateAsync(items);
      window.location.href = session.url;
    } catch (error: any) {
      if (error.message?.includes('Stripe configuration missing')) {
        toast.error('Payment system not configured. Please contact support.');
      } else {
        toast.error('Failed to create checkout session');
      }
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {children}
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Shopping Cart</SheetTitle>
        </SheetHeader>

        <div className="flex flex-col h-full mt-6">
          {cartLoading ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : cartWithDetails.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-muted-foreground">Your cart is empty</p>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto space-y-4">
                {cartWithDetails.map(item => (
                  <div key={item.productId} className="flex gap-4">
                    <img
                      src={item.product!.images[0]?.url.getDirectURL() || '/assets/generated/luxury-watch-1.dim_800x800.jpg'}
                      alt={item.product!.name}
                      className="w-20 h-20 object-cover rounded-md"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium text-sm">{item.product!.name}</h4>
                      <p className="text-sm text-muted-foreground">{item.product!.brand}</p>
                      <p className="text-sm font-semibold mt-1">
                        ${(Number(item.product!.priceCents) / 100).toLocaleString()}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => handleUpdateQuantity(item.productId, -1)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="text-sm w-8 text-center">{Number(item.quantity)}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => handleUpdateQuantity(item.productId, 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 ml-auto"
                          onClick={() => handleRemove(item.productId)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 space-y-4">
                <Separator />
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total</span>
                  <span>${(total / 100).toLocaleString()}</span>
                </div>
                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleCheckout}
                  disabled={createCheckoutSession.isPending}
                >
                  {createCheckoutSession.isPending ? 'Processing...' : 'Checkout'}
                </Button>
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
