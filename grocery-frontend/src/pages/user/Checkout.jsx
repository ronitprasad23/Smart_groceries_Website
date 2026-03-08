import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { ArrowLeft, CreditCard, Banknote, ShieldCheck, CheckCircle2 } from 'lucide-react';

const Checkout = () => {
    const navigate = useNavigate();
    const { cartItems, totals, clearCart } = useCart();
    const [paymentMethod, setPaymentMethod] = useState('credit-card');
    const [isProcessing, setIsProcessing] = useState(false);

    // Redirect back to cart if it's empty
    if (cartItems.length === 0 && !isProcessing) {
        navigate('/cart');
        return null; // Prevents render flash
    }

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        address: '',
        city: '',
        state: '',
        zipCode: ''
    });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handlePlaceOrder = async (e) => {
        e.preventDefault();

        // Basic Validation
        if (!formData.firstName || !formData.lastName || !formData.address || !formData.city || !formData.zipCode) {
            alert("Please fill in all required shipping address fields.");
            return;
        }

        const userData = JSON.parse(localStorage.getItem('userData'));
        if (!userData) {
            alert("Please login to place an order.");
            navigate('/user-login');
            return;
        }

        setIsProcessing(true);

        try {
            const orderData = {
                userId: userData.id,
                totalAmount: totals.total,
                paymentMethod: paymentMethod,
                shippingAddress: `${formData.address}, ${formData.city}, ${formData.state} ${formData.zipCode}, email: ${formData.email}`,
                items: cartItems.map(item => ({
                    id: item.id,
                    quantity: item.quantity,
                    price: item.price
                }))
            };

            const response = await fetch('http://localhost:5000/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(orderData)
            });

            const data = await response.json();

            if (data.success) {
                clearCart();
                navigate(`/order-success/${data.orderId}`);
            } else {
                alert(data.message || "Failed to place order.");
            }
        } catch (error) {
            console.error('Checkout error:', error);
            alert("Server connection failed. Please try again.");
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="checkout-page">
            <div className="cart-header-container">
                <div className="cart-container">
                    <button onClick={() => navigate('/cart')} className="back-to-shop-btn">
                        <ArrowLeft size={18} /> Back to Cart
                    </button>
                    <h1>Secure Checkout</h1>
                </div>
            </div>

            <main className="cart-container checkout-main-layout">
                {/* Left: Input Forms */}
                <form className="checkout-forms" onSubmit={handlePlaceOrder}>
                    {/* Shipping Address */}
                    <section className="form-section">
                        <h2>1. Shipping Address</h2>
                        <div className="form-grid">
                            <div className="input-group">
                                <label>First Name *</label>
                                <input required type="text" name="firstName" value={formData.firstName} onChange={handleInputChange} placeholder="John" />
                            </div>
                            <div className="input-group">
                                <label>Last Name *</label>
                                <input required type="text" name="lastName" value={formData.lastName} onChange={handleInputChange} placeholder="Doe" />
                            </div>
                        </div>

                        <div className="input-group">
                            <label>Email Address *</label>
                            <input required type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="john@example.com" />
                        </div>

                        <div className="input-group">
                            <label>Street Address *</label>
                            <input required type="text" name="address" value={formData.address} onChange={handleInputChange} placeholder="123 Fresh Lane" />
                        </div>

                        <div className="form-grid-3">
                            <div className="input-group">
                                <label>City *</label>
                                <input required type="text" name="city" value={formData.city} onChange={handleInputChange} placeholder="Springfield" />
                            </div>
                            <div className="input-group">
                                <label>State</label>
                                <input type="text" name="state" value={formData.state} onChange={handleInputChange} placeholder="IL" />
                            </div>
                            <div className="input-group">
                                <label>ZIP / Postal *</label>
                                <input required type="text" name="zipCode" value={formData.zipCode} onChange={handleInputChange} placeholder="12345" />
                            </div>
                        </div>
                    </section>

                    {/* Payment Method */}
                    <section className="form-section">
                        <h2>2. Payment Method</h2>
                        <div className="payment-options">
                            {/* Credit Card Card */}
                            <div
                                className={`payment-card ${paymentMethod === 'credit-card' ? 'active' : ''}`}
                                onClick={() => setPaymentMethod('credit-card')}
                            >
                                <div className="payment-icon"><CreditCard size={24} /></div>
                                <div className="payment-info">
                                    <h3>Credit Card</h3>
                                    <p>Safe transer via Stripe</p>
                                </div>
                                <div className="payment-radio">
                                    {paymentMethod === 'credit-card' && <CheckCircle2 size={24} color="#6366f1" />}
                                </div>
                            </div>

                            {/* PayPal Option */}
                            <div
                                className={`payment-card ${paymentMethod === 'paypal' ? 'active' : ''}`}
                                onClick={() => setPaymentMethod('paypal')}
                            >
                                <div className="payment-icon" style={{ color: '#00457C' }}><CreditCard size={24} /></div>
                                <div className="payment-info">
                                    <h3>PayPal</h3>
                                    <p>You will be redirected</p>
                                </div>
                                <div className="payment-radio">
                                    {paymentMethod === 'paypal' && <CheckCircle2 size={24} color="#6366f1" />}
                                </div>
                            </div>

                            {/* Cash on Delivery Card */}
                            <div
                                className={`payment-card ${paymentMethod === 'cash' ? 'active' : ''}`}
                                onClick={() => setPaymentMethod('cash')}
                            >
                                <div className="payment-icon" style={{ color: '#10b981' }}><Banknote size={24} /></div>
                                <div className="payment-info">
                                    <h3>Cash on Delivery</h3>
                                    <p>Pay when you receive</p>
                                </div>
                                <div className="payment-radio">
                                    {paymentMethod === 'cash' && <CheckCircle2 size={24} color="#6366f1" />}
                                </div>
                            </div>
                        </div>

                        {/* Expandable Credit Card Form (Mock) */}
                        {paymentMethod === 'credit-card' && (
                            <div className="credit-card-details">
                                <div className="input-group">
                                    <label>Card Number</label>
                                    <input type="text" placeholder="0000 0000 0000 0000" />
                                </div>
                                <div className="form-grid">
                                    <div className="input-group">
                                        <label>Expiry Date</label>
                                        <input type="text" placeholder="MM/YY" />
                                    </div>
                                    <div className="input-group">
                                        <label>CVC / CVV</label>
                                        <input type="text" placeholder="123" />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label>Name on Card</label>
                                    <input type="text" placeholder="JOHN DOE" />
                                </div>
                            </div>
                        )}
                    </section>

                    <button
                        type="submit"
                        className={`btn-place-order ${isProcessing ? 'processing' : ''}`}
                        disabled={isProcessing}
                    >
                        {isProcessing ? 'Processing Order...' : `Pay $${totals.total.toFixed(2)}`}
                    </button>

                </form>

                {/* Right: Order Summary */}
                <aside className="checkout-summary">
                    <div className="summary-card">
                        <h2>Your Order</h2>

                        {/* Mini Cart Display */}
                        <div className="mini-cart-list">
                            {cartItems.map((item) => (
                                <div key={item.id} className="mini-cart-item">
                                    <div className="mini-img">
                                        <img src={item.image_url || 'https://via.placeholder.com/60'} alt={item.name} />
                                    </div>
                                    <div className="mini-info">
                                        <h4>{item.name}</h4>
                                        <span className="mini-qty">Qty: {item.quantity}</span>
                                    </div>
                                    <div className="mini-price">
                                        ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <hr className="summary-divider" />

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
                                <span>Discount Apply</span>
                                <span>-${totals.discount.toFixed(2)}</span>
                            </div>
                        )}

                        <hr className="summary-divider" />

                        <div className="summary-row total-row">
                            <span>Total</span>
                            <span>${totals.total.toFixed(2)}</span>
                        </div>

                        <div className="secure-checkout-msg mt-6" style={{ marginTop: '1.5rem', justifyContent: 'flex-start' }}>
                            <ShieldCheck size={20} /> Encrypted & Secure Checkout
                        </div>
                    </div>
                </aside>
            </main>
        </div>
    );
};

export default Checkout;
