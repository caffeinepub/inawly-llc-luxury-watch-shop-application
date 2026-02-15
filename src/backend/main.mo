import Map "mo:core/Map";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Set "mo:core/Set";
import Order "mo:core/Order";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Stripe "stripe/stripe";
import OutCall "http-outcalls/outcall";



actor {
  // Storage and Authorization
  include MixinStorage();
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Types
  public type UserProfile = {
    name : Text;
    email : Text;
    phone : Text;
    shippingAddress : Text;
  };

  public type ProductImage = {
    url : Storage.ExternalBlob;
    description : Text;
  };

  public type WatchProduct = {
    id : Text;
    name : Text;
    brand : Text;
    collection : Text;
    priceCents : Nat;
    description : Text;
    specifications : Text;
    material : Text;
    images : [ProductImage];
    featured : Bool;
  };

  public type CartItem = {
    productId : Text;
    quantity : Nat;
  };

  public type OrderItem = {
    productId : Text;
    quantity : Nat;
    priceCents : Nat;
  };

  public type Order = {
    id : Text;
    user : Principal;
    items : [OrderItem];
    totalCents : Nat;
    timestamp : Int;
    status : Text;
    stripeSessionId : ?Text;
  };

  public type BrandStory = {
    title : Text;
    content : Text;
    images : [ProductImage];
  };

  public type ContactInfo = {
    address : Text;
    email : Text;
    phone : Text;
    businessHours : Text;
  };

  // Comparison module for WatchProduct
  module WatchProduct {
    public func compare(a : WatchProduct, b : WatchProduct) : Order.Order {
      switch (Text.compare(a.brand, b.brand)) {
        case (#equal) { Text.compare(a.name, b.name) };
        case (order) { order };
      };
    };

    public func compareByPrice(a : WatchProduct, b : WatchProduct) : Order.Order {
      Nat.compare(a.priceCents, b.priceCents);
    };
  };

  // Comparison module for Order
  module OrderExt {
    public func compare(a : Order, b : Order) : Order.Order {
      Int.compare(b.timestamp, a.timestamp); // Newest first
    };
  };

  // Storage
  let productCatalog = Map.empty<Text, WatchProduct>();
  let orders = Map.empty<Text, Order>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  var brandStory : ?BrandStory = null;

  // Default Inawly LLC ContactInfo with updated address
  var contactInfo : ?ContactInfo = ?{
    address = "606 OAK GROVE BLVD, PADUCAH KY 42001, United States";
    email = "admin@inawly.store";
    phone = "+44 20 1234 5678";
    businessHours = "Mon-Fri: 9am-6pm";
  };

  var stripeConfig : ?Stripe.StripeConfiguration = null;

  // Shopping Cart Management
  let shoppingCarts = Map.empty<Principal, [CartItem]>();

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Shopping Cart Management
  public query ({ caller }) func getCart() : async [CartItem] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access cart");
    };
    switch (shoppingCarts.get(caller)) {
      case (null) { [] };
      case (?items) { items };
    };
  };

  public shared ({ caller }) func addToCart(item : CartItem) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add to cart");
    };
    let currentCart = switch (shoppingCarts.get(caller)) {
      case (null) { [] };
      case (?items) { items };
    };

    let updatedCart = currentCart.map(
      func(existing) {
        if (existing.productId == item.productId) {
          { existing with quantity = existing.quantity + item.quantity };
        } else { existing };
      }
    );

    let productExists = productCatalog.containsKey(item.productId);
    if (not productExists) { Runtime.trap("Product does not exist") };

    let finalCart = if (updatedCart.any(func(ci) { ci.productId == item.productId })) {
      updatedCart;
    } else {
      updatedCart.concat([item]);
    };

    shoppingCarts.add(caller, finalCart);
  };

  public shared ({ caller }) func removeFromCart(productId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove from cart");
    };
    let currentCart = switch (shoppingCarts.get(caller)) {
      case (null) { [] };
      case (?items) { items };
    };
    let filteredCart = currentCart.filter(func(item) { item.productId != productId });
    shoppingCarts.add(caller, filteredCart);
  };

  public shared ({ caller }) func clearCart() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can clear cart");
    };
    shoppingCarts.add(caller, []);
  };

  // Products Management
  public shared ({ caller }) func addProduct(product : WatchProduct) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add products");
    };
    productCatalog.add(product.id, product);
  };

  public shared ({ caller }) func updateProduct(product : WatchProduct) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };
    productCatalog.add(product.id, product);
  };

  public shared ({ caller }) func deleteProduct(productId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };
    productCatalog.remove(productId);
  };

  public query ({ caller }) func getProduct(productId : Text) : async WatchProduct {
    switch (productCatalog.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) { product };
    };
  };

  public query ({ caller }) func getAllProducts() : async [WatchProduct] {
    productCatalog.values().toArray().sort();
  };

  public query ({ caller }) func getFeaturedProducts() : async [WatchProduct] {
    productCatalog.values().toArray().filter(func(p) { p.featured }).sort();
  };

  public query ({ caller }) func filterProductsByPriceRange(minCents : Nat, maxCents : Nat) : async [WatchProduct] {
    productCatalog.values().toArray().filter(
      func(product) {
        product.priceCents >= minCents and product.priceCents <= maxCents
      }
    ).sort(WatchProduct.compareByPrice);
  };

  public query ({ caller }) func filterProductsByBrand(brand : Text) : async [WatchProduct] {
    productCatalog.values().toArray().filter(
      func(product) { Text.equal(product.brand, brand) }
    ).sort();
  };

  public query ({ caller }) func getUniqueCollections() : async [Text] {
    let collections = Set.empty<Text>();
    productCatalog.values().toArray().values().forEach(
      func(product) {
        collections.add(product.collection);
      }
    );
    collections.toArray();
  };

  // Order Processing and Stripe Integration
  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create checkout sessions");
    };
    switch (stripeConfig) {
      case (null) { Runtime.trap("Stripe configuration missing") };
      case (?config) {
        await Stripe.createCheckoutSession(config, caller, items, successUrl, cancelUrl, transform);
      };
    };
  };

  public shared ({ caller }) func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can check session status");
    };
    switch (stripeConfig) {
      case (null) { Runtime.trap("Stripe configuration missing") };
      case (?config) {
        await Stripe.getSessionStatus(config, sessionId, transform);
      };
    };
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can configure Stripe");
    };
    stripeConfig := ?config;
  };

  public query ({ caller }) func isStripeConfigured() : async Bool {
    stripeConfig != null;
  };

  // Orders Management
  public query ({ caller }) func getOrder(orderId : Text) : async Order {
    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        if (order.user != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own orders");
        };
        order;
      };
    };
  };

  public query ({ caller }) func getOrderHistory() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view order history");
    };
    let userOrders = orders.values().toArray().filter(
      func(order) {
        order.user == caller;
      }
    ).sort();
    userOrders;
  };

  public shared ({ caller }) func createOrder(items : [OrderItem], totalCents : Nat, stripeSessionId : ?Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create orders");
    };
    let orderId = (Time.now().toText() # caller.toText());
    let order : Order = {
      id = orderId;
      user = caller;
      items;
      totalCents;
      timestamp = Time.now();
      status = "Pending Payment";
      stripeSessionId;
    };
    orders.add(orderId, order);
    orderId;
  };

  public shared ({ caller }) func updateOrderStatus(orderId : Text, status : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };
    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        let updatedOrder = { order with status };
        orders.add(orderId, updatedOrder);
      };
    };
  };

  // Brand Story & Contact Management
  public shared ({ caller }) func updateBrandStory(story : BrandStory) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update brand story");
    };
    brandStory := ?story;
  };

  public shared ({ caller }) func updateContactInfo(info : ContactInfo) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update contact info");
    };
    contactInfo := ?info;
  };

  public query ({ caller }) func getBrandStory() : async ?BrandStory {
    brandStory;
  };

  public query ({ caller }) func getContactInfo() : async ?ContactInfo {
    contactInfo;
  };
};
