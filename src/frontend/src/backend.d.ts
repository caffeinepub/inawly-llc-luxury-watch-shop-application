import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface ProductImage {
    url: ExternalBlob;
    description: string;
}
export interface OrderItem {
    productId: string;
    quantity: bigint;
    priceCents: bigint;
}
export interface Order {
    id: string;
    status: string;
    totalCents: bigint;
    user: Principal;
    timestamp: bigint;
    items: Array<OrderItem>;
    stripeSessionId?: string;
}
export interface http_header {
    value: string;
    name: string;
}
export interface WatchProduct {
    id: string;
    specifications: string;
    featured: boolean;
    collection: string;
    name: string;
    description: string;
    brand: string;
    priceCents: bigint;
    material: string;
    images: Array<ProductImage>;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface ShoppingItem {
    productName: string;
    currency: string;
    quantity: bigint;
    priceInCents: bigint;
    productDescription: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface BrandStory {
    title: string;
    content: string;
    images: Array<ProductImage>;
}
export type StripeSessionStatus = {
    __kind__: "completed";
    completed: {
        userPrincipal?: string;
        response: string;
    };
} | {
    __kind__: "failed";
    failed: {
        error: string;
    };
};
export interface StripeConfiguration {
    allowedCountries: Array<string>;
    secretKey: string;
}
export interface CartItem {
    productId: string;
    quantity: bigint;
}
export interface ContactInfo {
    businessHours: string;
    email: string;
    address: string;
    phone: string;
}
export interface UserProfile {
    name: string;
    email: string;
    shippingAddress: string;
    phone: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addProduct(product: WatchProduct): Promise<void>;
    addToCart(item: CartItem): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    clearCart(): Promise<void>;
    createCheckoutSession(items: Array<ShoppingItem>, successUrl: string, cancelUrl: string): Promise<string>;
    createOrder(items: Array<OrderItem>, totalCents: bigint, stripeSessionId: string | null): Promise<string>;
    deleteProduct(productId: string): Promise<void>;
    filterProductsByBrand(brand: string): Promise<Array<WatchProduct>>;
    filterProductsByPriceRange(minCents: bigint, maxCents: bigint): Promise<Array<WatchProduct>>;
    getAllProducts(): Promise<Array<WatchProduct>>;
    getBrandStory(): Promise<BrandStory | null>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCart(): Promise<Array<CartItem>>;
    getContactInfo(): Promise<ContactInfo | null>;
    getFeaturedProducts(): Promise<Array<WatchProduct>>;
    getOrder(orderId: string): Promise<Order>;
    getOrderHistory(): Promise<Array<Order>>;
    getProduct(productId: string): Promise<WatchProduct>;
    getStripeSessionStatus(sessionId: string): Promise<StripeSessionStatus>;
    getUniqueCollections(): Promise<Array<string>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    isStripeConfigured(): Promise<boolean>;
    removeFromCart(productId: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setStripeConfiguration(config: StripeConfiguration): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateBrandStory(story: BrandStory): Promise<void>;
    updateContactInfo(info: ContactInfo): Promise<void>;
    updateOrderStatus(orderId: string, status: string): Promise<void>;
    updateProduct(product: WatchProduct): Promise<void>;
}
