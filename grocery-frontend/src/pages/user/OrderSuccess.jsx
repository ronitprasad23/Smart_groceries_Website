import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, Package, Truck, Calendar, ArrowRight } from 'lucide-react';

const OrderSuccess = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrderDetails = async () => {
            try {
                const response = await fetch(`http://localhost:5000/api/orders/${orderId}`);
                const data = await response.json();
                if (data.success) {
                    setOrder(data.order);
                }
            } catch (error) {
                console.error("Error fetching order details:", error);
            } finally {
                setLoading(false);
            }
        };

        if (orderId) {
            fetchOrderDetails();
        }
    }, [orderId]);

    // Calculate estimated delivery (e.g., 3 days from order date)
    const getEstimatedDelivery = (dateString) => {
        const date = dateString ? new Date(dateString) : new Date();
        date.setDate(date.getDate() + 3);
        return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    };

    if (loading) {
        return (
            <div className="os-container os-loading">
                <p>Loading order details...</p>
            </div>
        );
    }

    return (
        <div className="os-container">
            <div className="os-card">
                <div className="os-success-icon">
                    <CheckCircle2 size={64} color="#10b981" />
                </div>

                <h1 className="os-title">Order Confirmed!</h1>
                <p className="os-subtitle">
                    Thank you for your purchase. We've received your order and will begin processing it right away.
                </p>

                <div className="os-details-box">
                    <div className="os-detail-item">
                        <div className="os-detail-icon"><Package size={20} /></div>
                        <div>
                            <p className="os-label">Order ID</p>
                            <p className="os-value">#{orderId || 'PENDING'}</p>
                        </div>
                    </div>

                    <div className="os-divider"></div>

                    <div className="os-detail-item">
                        <div className="os-detail-icon"><Calendar size={20} /></div>
                        <div>
                            <p className="os-label">Date</p>
                            <p className="os-value">
                                {order ? new Date(order.created_at).toLocaleDateString() : new Date().toLocaleDateString()}
                            </p>
                        </div>
                    </div>

                    <div className="os-divider"></div>

                    <div className="os-detail-item">
                        <div className="os-detail-icon"><Truck size={20} /></div>
                        <div>
                            <p className="os-label">Estimated Delivery</p>
                            <p className="os-value os-highlight">
                                {getEstimatedDelivery(order?.created_at)}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="os-actions">
                    <button className="os-primary-btn" onClick={() => navigate('/shop')}>
                        Continue Shopping <ArrowRight size={18} />
                    </button>
                    <button className="os-secondary-btn" onClick={() => navigate('/home')}>
                        Back to Home
                    </button>
                </div>
            </div>

            <style>{`
                .os-container {
                    min-height: 100vh;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background-color: #f8fafc;
                    padding: 2rem;
                    font-family: 'Outfit', sans-serif;
                }
                .os-loading {
                    font-size: 1.25rem;
                    color: #64748b;
                    font-weight: 500;
                }
                .os-card {
                    background: white;
                    border-radius: 24px;
                    padding: 3rem;
                    max-width: 600px;
                    width: 100%;
                    box-shadow: 0 20px 40px rgba(0,0,0,0.04);
                    text-align: center;
                }
                .os-success-icon {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    width: 100px;
                    height: 100px;
                    background: #d1fae5;
                    border-radius: 50%;
                    margin-bottom: 1.5rem;
                }
                .os-title {
                    font-size: 2.5rem;
                    font-weight: 800;
                    color: #0f172a;
                    margin-bottom: 0.5rem;
                }
                .os-subtitle {
                    color: #64748b;
                    font-size: 1.1rem;
                    line-height: 1.6;
                    margin-bottom: 2.5rem;
                }
                .os-details-box {
                    background: #f8fafc;
                    border-radius: 16px;
                    padding: 1.5rem;
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                    text-align: left;
                    margin-bottom: 2.5rem;
                    border: 1px solid #e2e8f0;
                }
                .os-detail-item {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                }
                .os-detail-icon {
                    width: 40px;
                    height: 40px;
                    background: white;
                    border-radius: 10px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #6366f1;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.02);
                }
                .os-label {
                    font-size: 0.875rem;
                    color: #64748b;
                    margin: 0 0 0.25rem 0;
                }
                .os-value {
                    font-weight: 700;
                    color: #0f172a;
                    margin: 0;
                    font-size: 1.1rem;
                }
                .os-highlight {
                    color: #10b981;
                }
                .os-divider {
                    height: 1px;
                    background: #e2e8f0;
                    width: 100%;
                }
                .os-actions {
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                }
                .os-primary-btn {
                    padding: 1rem 2rem;
                    background: #6366f1;
                    color: white;
                    border: none;
                    border-radius: 12px;
                    font-size: 1.1rem;
                    font-weight: 600;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.5rem;
                    transition: background 0.2s, transform 0.1s;
                }
                .os-primary-btn:hover {
                    background: #4f46e5;
                    transform: translateY(-2px);
                }
                .os-secondary-btn {
                    padding: 1rem 2rem;
                    background: white;
                    color: #475569;
                    border: 1px solid #cbd5e1;
                    border-radius: 12px;
                    font-size: 1.1rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .os-secondary-btn:hover {
                    background: #f1f5f9;
                    color: #0f172a;
                }
            `}</style>
        </div>
    );
};

export default OrderSuccess;
