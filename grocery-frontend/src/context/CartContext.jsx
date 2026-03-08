import React, { createContext, useContext, useState, useEffect } from 'react';

// Create Context
const CartContext = createContext();

// Custom hook to use the cart context
export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
    // Initialize cart state from local storage if available
    const [cartItems, setCartItems] = useState(() => {
        try {
            const localData = localStorage.getItem('smart_grocery_cart');
            return localData ? JSON.parse(localData) : [];
        } catch (error) {
            console.error("Error reading cart from local storage", error);
            return [];
        }
    });

    const [couponDiscount, setCouponDiscount] = useState(0);

    // Save to local storage whenever cart changes
    useEffect(() => {
        localStorage.setItem('smart_grocery_cart', JSON.stringify(cartItems));
    }, [cartItems]);

    // Add item to cart
    const addToCart = (product, quantity = 1) => {
        setCartItems(prevItems => {
            const existingItem = prevItems.find(item => item.id === product.id);
            if (existingItem) {
                // If item exists, update its quantity
                return prevItems.map(item =>
                    item.id === product.id
                        ? { ...item, quantity: item.quantity + quantity }
                        : item
                );
            }
            // If new item, add to array
            return [...prevItems, { ...product, quantity }];
        });
    };

    // Remove item completely from cart
    const removeFromCart = (productId) => {
        setCartItems(prevItems => prevItems.filter(item => item.id !== productId));
    };

    // Update quantity of an item
    const updateQuantity = (productId, newQuantity) => {
        if (newQuantity < 1) return; // Optional: Could autoremove if < 1
        setCartItems(prevItems =>
            prevItems.map(item =>
                item.id === productId ? { ...item, quantity: newQuantity } : item
            )
        );
    };

    // Clear entire cart
    const clearCart = () => {
        setCartItems([]);
        setCouponDiscount(0);
    };

    // Apply a coupon (mock logic)
    const applyCoupon = (code) => {
        if (code.toUpperCase() === 'SAVE10') {
            setCouponDiscount(10); // $10 flat discount
            return { success: true, message: 'Coupon applied! $10 off.' };
        }
        if (code.toUpperCase() === 'WELCOME20') {
            setCouponDiscount(20);
            return { success: true, message: 'Welcome code applied! $20 off.' };
        }
        return { success: false, message: 'Invalid or expired coupon.' };
    };

    // Calculate totals
    const cartTotals = () => {
        const subtotal = cartItems.reduce((total, item) => total + (parseFloat(item.price) * item.quantity), 0);
        const taxRate = 0.05; // 5% tax
        const tax = subtotal * taxRate;
        const deliveryFee = subtotal > 50 || subtotal === 0 ? 0 : 5; // Free delivery over $50

        // Calculate total after discount, ensuring it doesn't go below 0
        const totalBeforeDiscount = subtotal + tax + deliveryFee;
        const total = Math.max(0, totalBeforeDiscount - couponDiscount);

        return {
            subtotal,
            tax,
            deliveryFee,
            discount: couponDiscount,
            total,
            itemCount: cartItems.reduce((count, item) => count + item.quantity, 0)
        };
    };

    return (
        <CartContext.Provider value={{
            cartItems,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart,
            applyCoupon,
            totals: cartTotals()
        }}>
            {children}
        </CartContext.Provider>
    );
};
