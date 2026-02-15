import { useEffect } from 'react';
import { useGetFeaturedProducts, useGetAllProducts, useGetContactInfo } from '../hooks/useQueries';
import ProductCard from '../components/ProductCard';
import { Button } from '@/components/ui/button';
import { ArrowRight, Clock, Award, Shield } from 'lucide-react';
import { toast } from 'sonner';

export default function HomePage() {
  const { data: featuredProducts = [], isLoading: featuredLoading } = useGetFeaturedProducts();
  const { data: allProducts = [], isLoading: allLoading } = useGetAllProducts();
  const { data: contactInfo } = useGetContactInfo();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const payment = params.get('payment');
    
    if (payment === 'success') {
      toast.success('Payment successful! Your order has been placed.');
      window.history.replaceState({}, '', window.location.pathname);
    } else if (payment === 'cancel') {
      toast.error('Payment cancelled. Your cart is still available.');
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background z-10" />
        <img
          src="/assets/generated/featured-collection-hero.dim_1200x600.jpg"
          alt="Luxury watches"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="relative z-20 text-center px-4 max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
            Timeless Elegance
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-8">
            Discover our collection of handcrafted luxury timepieces
          </p>
          <Button size="lg" className="text-lg px-8" onClick={() => {
            document.getElementById('featured')?.scrollIntoView({ behavior: 'smooth' });
          }}>
            Explore Collection
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                <Clock className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Swiss Craftsmanship</h3>
              <p className="text-muted-foreground">
                Each timepiece is meticulously crafted by master watchmakers
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                <Award className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Lifetime Warranty</h3>
              <p className="text-muted-foreground">
                Every watch comes with our comprehensive lifetime warranty
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                <Shield className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Authenticity Guaranteed</h3>
              <p className="text-muted-foreground">
                Certificate of authenticity with every purchase
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section id="featured" className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Featured Collection</h2>
            <p className="text-xl text-muted-foreground">
              Handpicked masterpieces from our exclusive collection
            </p>
          </div>

          {featuredLoading ? (
            <div className="flex justify-center py-12">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No featured products available</p>
            </div>
          )}
        </div>
      </section>

      {/* All Products */}
      <section id="collection" className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Complete Collection</h2>
            <p className="text-xl text-muted-foreground">
              Browse our entire range of luxury timepieces
            </p>
          </div>

          {allLoading ? (
            <div className="flex justify-center py-12">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : allProducts.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {allProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No products available</p>
            </div>
          )}
        </div>
      </section>

      {/* Brand Story */}
      <section id="story" className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <img
                src="/assets/generated/brand-story-hero.dim_1200x600.jpg"
                alt="Our story"
                className="rounded-lg shadow-2xl"
              />
            </div>
            <div>
              <h2 className="text-4xl font-bold mb-6">Our Heritage</h2>
              <p className="text-lg text-muted-foreground mb-4">
                Inawly LLC has been at the forefront of luxury watchmaking, 
                combining traditional Swiss craftsmanship with innovative design.
              </p>
              <p className="text-lg text-muted-foreground mb-4">
                Each timepiece is a testament to our commitment to excellence, 
                precision, and timeless elegance. Our master watchmakers dedicate 
                hundreds of hours to perfecting every detail.
              </p>
              <p className="text-lg text-muted-foreground">
                We believe that a watch is more than just a tool to tell time—it's 
                a statement of character, a work of art, and a legacy to be passed 
                down through generations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-4xl font-bold mb-6">Visit Our Boutique</h2>
            {contactInfo ? (
              <div className="space-y-4 text-lg">
                <p className="text-muted-foreground">
                  <strong className="text-foreground">Address:</strong><br />
                  {contactInfo.address}
                </p>
                <p className="text-muted-foreground">
                  <strong className="text-foreground">Email:</strong><br />
                  <a href={`mailto:${contactInfo.email}`} className="hover:text-foreground transition-colors">
                    {contactInfo.email}
                  </a>
                </p>
                <p className="text-muted-foreground">
                  <strong className="text-foreground">Phone:</strong><br />
                  <a href={`tel:${contactInfo.phone}`} className="hover:text-foreground transition-colors">
                    {contactInfo.phone}
                  </a>
                </p>
                <p className="text-muted-foreground">
                  <strong className="text-foreground">Business Hours:</strong><br />
                  {contactInfo.businessHours}
                </p>
              </div>
            ) : (
              <div className="space-y-4 text-lg">
                <p className="text-muted-foreground">
                  <strong className="text-foreground">Email:</strong><br />
                  <a href="mailto:admin@inawly.store" className="hover:text-foreground transition-colors">
                    admin@inawly.store
                  </a>
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
