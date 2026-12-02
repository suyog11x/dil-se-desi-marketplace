# Dil Se Desi Marketplace

# PROJECT: DIL SE DESI – Local Artisans & Street Vendors Marketplace

Build a complete, production-quality, responsive Indian hyperlocal marketplace called **DIL SE DESI**.

**Tagline:** Every Purchase Tells a Story, Every Artisan Builds a Dream.

### 1. PRODUCT CONCEPT
HAAT connects local street food vendors, artisans, weavers, and small businesses with nearby customers.

Customers can discover vendors, browse products, customize orders, check availability, add items to cart, and book pickup slots. Vendors can manage their storefronts, products, stock, menus, and customer orders.

Build a functional marketplace, not just a static landing page.

### 2. DESIGN & BRANDING
Create a premium, modern, editorial-style Indian marketplace experience.

**Color palette:**
- Forest Green: #183F32
- Warm Ivory: #F8F5EE
- Terracotta: #C65D40
- Mustard: #D9A441
- Charcoal: #252722
- White: #FFFFFF

**Typography:** Manrope for UI/body and DM Serif Display for headlines.

Use authentic Indian marketplace photography, strong typography, intentional whitespace, image-led layouts, subtle borders, Lucide icons and smooth micro-interactions.

Avoid generic AI templates, purple/blue gradients, excessive rounded cards, glassmorphism, unnecessary animations, and repetitive layouts.

### 3. LANDING PAGE
Create a memorable landing page containing:

- Sticky responsive navbar with HAAT logo, Discover, Food, Handcrafted, Vendors, location selector, search, cart and profile.
- Editorial hero section with headline: **"Your neighbourhood has a lot to offer."**
- Supporting text introducing local food, crafts and businesses.
- CTAs: Explore Local Finds and Become a Vendor.
- Six discovery categories: Street Food, Homemade Specials, Handloom & Textiles, Handmade Crafts, Fresh Produce and Local Essentials.
- Featured vendors with images, ratings, location, description and open/closed status.
- Trending products with price, availability and Quick Add.
- Artisan/vendor storytelling section.
- Become a Vendor promotional section.
- Professional footer with About, Contact, Support, Social Links, Privacy and Terms.

Use realistic sample vendors such as Basava Benne Dosa, Namma Chaat Corner, Kittur Handloom Studio, Aaji's Kitchen, Malaprabha Pottery and Desi Pickle House.

### 4. CUSTOMER FUNCTIONALITY
Implement all of the following:

**Discovery & Search**
- Search products and vendors with suggestions.
- Filter by category and availability.
- Sort by popularity, price and distance.
- Display proper empty states.

**Vendor Storefronts**
- Dedicated page for every vendor.
- Cover image, profile, location, ratings, opening hours and description.
- Product categories, search and filters.
- Product images, descriptions, prices and stock status.

**Product Customization**
- Food: size, spice level, toppings and special instructions.
- Crafts: size, color and available variations.
- Update prices dynamically based on selections.

**Shopping Cart**
- Add/remove products and change quantities.
- Display selected customizations.
- Automatically calculate subtotal, charges and total.
- Persistent cart using localStorage or backend.
- Slide-out cart drawer and live cart count.

**Pickup & Checkout**
- Select pickup date and available time slot.
- Disable unavailable slots.
- Collect customer name and phone number.
- Show order summary and confirmation with order ID, vendor, products, total, pickup time and order status.

### 5. VENDOR MODE
Add a visible Customer/Vendor mode switch.

Create a separate vendor dashboard with:

**Dashboard:** Today's orders, total sales, available products, sold-out products and pending orders.

**Inventory Management:**
- View, add, edit and remove products.
- Manage name, description, category, price, image and customization options.
- Toggle IN STOCK / SOLD OUT.
- Immediately synchronize stock changes with customer storefronts.
- Disable purchasing for sold-out products.

**Order Management:**
- Display order ID, customer, products, quantities, pickup time and amount.
- Allow status updates: New → Accepted → Preparing → Ready for Pickup → Completed.
- Reflect status changes in customer order tracking.

### 6. INTERACTIONS & RESPONSIVENESS
Make every important button and interaction functional.

Include:
- Smooth navigation and transitions.
- Toast notifications.
- Search and filters.
- Cart updates and checkout.
- Working inventory toggles.
- Form validation and success messages.
- Loading skeletons and empty states.
- Subtle hover effects and animations.

Ensure excellent mobile, tablet and desktop responsiveness, including mobile navigation, touch-friendly controls, responsive product grids and mobile-friendly vendor dashboards.

### 7. TECHNICAL STACK
Use:
- React + TypeScript
- Tailwind CSS
- shadcn/ui
- Lucide React
- Framer Motion
- Supabase for authentication, database and storage if configured.

Use reusable components, centralized cart state, shared inventory state, proper routing and data-driven rendering.

If Supabase is unavailable, use realistic mock data and localStorage persistence. Keep the architecture backend-ready.

Do not create buttons that only look functional. All core customer and vendor workflows must work.

### 8. FINAL QUALITY REQUIREMENTS
Build a cohesive, competition-quality startup product, not a generic AI-generated website.

Prioritize:
1. Distinctive visual identity.
2. Excellent UI/UX.
3. Fully functional customer shopping experience.
4. Separate and functional vendor dashboard.
5. Real-time synchronization of product availability and order statuses.
6. Responsive design.
7. Reliable state management and data persistence.

**IMPORTANT:** Focus on completing the entire customer-to-vendor journey. Maintain consistent design quality across the landing page, storefronts, cart, checkout and vendor dashboard.

Build the complete DIL SE DESI marketplace experience, WEBSISTE UI.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/6d793619-e459-4cd2-b585-e8d46649ce53).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
