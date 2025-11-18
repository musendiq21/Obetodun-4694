# Nigerian Restaurant Web Application Context

## Asset Images (in public folder)
1. **jollof-rice.png** - Nigerian jollof rice dish with chicken
2. **egusi-soup.png** - Traditional egusi soup with meat
3. **suya-skewers.png** - Nigerian suya skewers with spicy beef
4. **pepper-soup.png** - Hot Nigerian pepper soup in clay pot
5. **pounded-yam.png** - Pounded yam with egusi soup
6. **fried-rice.png** - Nigerian fried rice with vegetables and shrimp
7. **amala-ewedu.png** - Amala and ewedu soup
8. **moi-moi.png** - Steamed bean pudding (moi moi)
9. **chin-chin.png** - Nigerian chin chin snacks
10. **chapman-drink.png** - Nigerian Chapman drink
11. **zobo-drink.png** - Nigerian zobo (hibiscus) drink
12. **restaurant-logo.png** - Restaurant logo with traditional clay pot
13. **restaurant-hero.png** - Restaurant interior ambiance photo
14. **food-spread.png** - Assorted Nigerian food spread

## Application Requirements

### User Features
1. **Browse Menu** - View all meals with prices, images, and categories (rice, swallow, drinks, sides, soups)
2. **Place Orders** - Add items to cart and place orders
3. **Order Tracking** - Real-time status updates (pending → preparing → out for delivery → delivered)
4. **User Accounts** - Sign up/login with OTP verification (SMS/email), password recovery, profile with order history
5. **Payment Integration** - Paystack and Flutterwave integration for online payments
6. **Delivery Details** - Address, phone number, delivery ETA

### Admin Features
1. **Menu Management** - Add, edit, remove meals, prices, and images
2. **Order Management** - View all orders, change status, assign riders
3. **Dashboard** - Daily sales, most ordered meals, new order notifications
4. **User Management** - View users, disable accounts, check order history

### Security Features
- OTP verification for login & payment
- JWT authentication
- CSRF protection
- Rate limiting
- Password hashing (bcrypt)
- Role-based access control
- Input validation and sanitization
- HTTPS/SSL ready

### Extra Features
- Push notifications for order updates
- Rider tracking with maps
- Promo codes & coupons
- Multi-branch support (optional)
- Email receipts after payment
- Dark mode
- PWA (Progressive Web App) support
