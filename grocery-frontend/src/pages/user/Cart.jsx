import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { Minus, Plus, Trash2, ArrowLeft, ShoppingBag } from 'lucide-react';
import brownEggsImg from '../../assets/brown-eggs.jpg';

const Cart = () => {
    const navigate = useNavigate();
    const { cartItems, updateQuantity, removeFromCart, applyCoupon, totals } = useCart();
    const [couponCode, setCouponCode] = useState('');
    const [couponMessage, setCouponMessage] = useState(null);

    const handleApplyCoupon = () => {
        if (!couponCode.trim()) return;
        const res = applyCoupon(couponCode);
        setCouponMessage(res);
        setTimeout(() => setCouponMessage(null), 4000);
    };

    if (cartItems.length === 0) {
        return (
            <div className="cart-page-empty">
                <div className="empty-cart-content">
                    <ShoppingBag size={64} className="text-slate-300 mb-4 mx-auto" />
                    <h2>Your cart is empty</h2>
                    <p>Looks like you haven't added anything to your cart yet.</p>
                    <button onClick={() => navigate('/shop')} className="btn-primary-large mt-6">
                        Start Shopping
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="cart-page">
            <div className="cart-header-container">
                <div className="cart-container">
                    <button onClick={() => navigate('/shop')} className="back-to-shop-btn">
                        <ArrowLeft size={18} /> Continue Shopping
                    </button>
                    <h1>Shopping Cart <span className="item-count">({totals.itemCount} items)</span></h1>
                </div>
            </div>

            <main className="cart-container cart-main-layout">
                {/* Left: Cart Items List */}
                <div className="cart-items-section">
                    <div className="cart-items-list">
                        {cartItems.map((item) => (
                            <div key={item.id} className="cart-item-card">
                                <div className="item-img-box">
                                    <img
                                        src={item.name === 'Brown Eggs (12pk)'
                                            ? brownEggsImg
                                            : (item.image_url || 'https://via.placeholder.com/150')}
                                        alt={item.name}
                                    />
                                </div>
                                <div className="item-details">
                                    <span className="item-category">{item.category_name}</span>
                                    <h3>{item.name}</h3>
                                    <div className="item-price">${parseFloat(item.price).toFixed(2)}</div>
                                </div>
                                <div className="item-actions">
                                    <div className="quantity-control">
                                        <button onClick={() => updateQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1}>
                                            <Minus size={16} />
                                        </button>
                                        <input type="number" readOnly value={item.quantity} />
                                        <button onClick={() => updateQuantity(item.id, item.quantity + 1)} disabled={item.quantity >= item.stock_quantity}>
                                            <Plus size={16} />
                                        </button>
                                    </div>
                                    <div className="item-total-price">
                                        ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                                    </div>
                                    <button className="remove-btn" onClick={() => removeFromCart(item.id)}>
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right: Order Summary */}
                <div className="cart-summary-section">
                    <div className="summary-card">
                        <h2>Order Summary</h2>

                        <div className="summary-row">
                            <span>Subtotal</span>
                            <span>${totals.subtotal.toFixed(2)}</span>
                        </div>
                        <div className="summary-row">
                            <span>Delivery Fee</span>
                            <span>{totals.deliveryFee === 0 ? <span className="text-green">Free</span> : `$${totals.deliveryFee.toFixed(2)}`}</span>
                        </div>
                        <div className="summary-row">
                            <span>Tax (5%)</span>
                            <span>${totals.tax.toFixed(2)}</span>
                        </div>

                        {totals.discount > 0 && (
                            <div className="summary-row text-green">
                                <span>Discount</span>
                                <span>-${totals.discount.toFixed(2)}</span>
                            </div>
                        )}

                        <hr className="summary-divider" />

                        <div className="summary-row total-row">
                            <span>Total</span>
                            <span>${totals.total.toFixed(2)}</span>
                        </div>

                        <div className="coupon-section">
                            <p className="text-sm text-slate-500 mb-2">Have a coupon code? (Try SAVE10)</p>
                            <div className="coupon-input-group">
                                <input
                                    type="text"
                                    placeholder="Enter Code"
                                    value={couponCode}
                                    onChange={(e) => setCouponCode(e.target.value)}
                                />
                                <button onClick={handleApplyCoupon}>Apply</button>
                            </div>
                            {couponMessage && (
                                <p className={`coupon-msg ${couponMessage.success ? 'success' : 'error'}`}>
                                    {couponMessage.message}
                                </p>
                            )}
                        </div>

                        <button className="checkout-btn" onClick={() => navigate('/checkout')}>
                            Proceed to Checkout
                        </button>

                        <div className="secure-checkout-msg">
                            <shieldCheck size={16} /> Secure Checkout Guarantee
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Cart;
