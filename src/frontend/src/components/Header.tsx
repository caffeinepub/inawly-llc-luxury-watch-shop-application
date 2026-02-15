import { ShoppingCart, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCart } from '../hooks/useQueries';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import CartSheet from './CartSheet';

export default function Header() {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const { data: cart = [] } = useGetCart();
  const queryClient = useQueryClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAuthenticated = !!identity;
  const disabled = loginStatus === 'logging-in';
  const cartItemCount = cart.reduce((sum, item) => sum + Number(item.quantity), 0);

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
    } else {
      try {
        await login();
      } catch (error: any) {
        console.error('Login error:', error);
        if (error.message === 'User is already authenticated') {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setMobileMenuOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-20 items-center justify-between px-4">
        <div className="flex items-center gap-8">
          <h1 className="text-2xl font-bold tracking-tight">Inawly LLC</h1>
          
          <nav className="hidden md:flex items-center gap-6">
            <button
              onClick={() => scrollToSection('featured')}
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Featured
            </button>
            <button
              onClick={() => scrollToSection('collection')}
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Collection
            </button>
            <button
              onClick={() => scrollToSection('story')}
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Our Story
            </button>
            <button
              onClick={() => scrollToSection('contact')}
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Contact
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <CartSheet>
            <Button variant="ghost" size="icon" className="relative">
              <ShoppingCart className="h-5 w-5" />
              {cartItemCount > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
                  {cartItemCount}
                </Badge>
              )}
            </Button>
          </CartSheet>

          <Button
            onClick={handleAuth}
            disabled={disabled}
            variant={isAuthenticated ? 'outline' : 'default'}
            className="hidden md:inline-flex"
          >
            {disabled ? 'Loading...' : isAuthenticated ? 'Logout' : 'Login'}
          </Button>

          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px]">
              <nav className="flex flex-col gap-4 mt-8">
                <button
                  onClick={() => scrollToSection('featured')}
                  className="text-left text-lg font-medium hover:text-primary transition-colors"
                >
                  Featured
                </button>
                <button
                  onClick={() => scrollToSection('collection')}
                  className="text-left text-lg font-medium hover:text-primary transition-colors"
                >
                  Collection
                </button>
                <button
                  onClick={() => scrollToSection('story')}
                  className="text-left text-lg font-medium hover:text-primary transition-colors"
                >
                  Our Story
                </button>
                <button
                  onClick={() => scrollToSection('contact')}
                  className="text-left text-lg font-medium hover:text-primary transition-colors"
                >
                  Contact
                </button>
                <Button
                  onClick={handleAuth}
                  disabled={disabled}
                  variant={isAuthenticated ? 'outline' : 'default'}
                  className="mt-4"
                >
                  {disabled ? 'Loading...' : isAuthenticated ? 'Logout' : 'Login'}
                </Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
