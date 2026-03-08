import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, MessageSquare, Send, X, PackageOpen, ThumbsUp, ChevronRight } from 'lucide-react';

const MyReviews = () => {
    const navigate = useNavigate();
    const [pastReviews, setPastReviews] = useState([]);
    const [unreviewedProducts, setUnreviewedProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Modal state
    const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
    const [activeProduct, setActiveProduct] = useState(null);
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');
    const [submitSuccess, setSubmitSuccess] = useState(false);

    useEffect(() => {
        fetchReviewData();
    }, []);

    const fetchReviewData = async () => {
        const localUser = JSON.parse(localStorage.getItem('userData'));
        if (!localUser || !localUser.id) {
            navigate('/user-login');
            return;
        }

        try {
            setLoading(true);

            // Fetch past reviews
            const reviewsRes = await fetch(`http://localhost:5000/api/reviews/user/${localUser.id}`);
            const reviewsData = await reviewsRes.json();

            // To get unreviewed products, we first need all user's past orders
            const ordersRes = await fetch(`http://localhost:5000/api/orders/user/${localUser.id}`);
            const ordersData = await ordersRes.json();

            if (reviewsData.success && ordersData.success) {
                setPastReviews(reviewsData.reviews);

                // Deduplicate purchased products
                const allPurchasedProducts = [];
                const seenProductIds = new Set();

                ordersData.orders.forEach(order => {
                    order.items.forEach(item => {
                        if (!seenProductIds.has(item.product_id)) {
                            seenProductIds.add(item.product_id);
                            allPurchasedProducts.push({
                                id: item.product_id,
                                name: item.name,
                                image_url: item.image_url,
                                order_date: order.created_at
                            });
                        }
                    });
                });

                // Filter out products that have already been reviewed by this user
                const reviewedProductIds = new Set(reviewsData.reviews.map(r => r.product_id));
                const pendingReviews = allPurchasedProducts.filter(p => !reviewedProductIds.has(p.id));

                setUnreviewedProducts(pendingReviews);
            } else {
                setError('Failed to fetch review data');
            }
        } catch (err) {
            console.error('Error fetching review data:', err);
            setError('Server error while loading reviews');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenReviewModal = (product) => {
        setActiveProduct(product);
        setRating(0);
        setHoverRating(0);
        setComment('');
        setSubmitError('');
        setSubmitSuccess(false);
        setIsReviewModalOpen(true);
    };

    const handleCloseReviewModal = () => {
        setIsReviewModalOpen(false);
        setTimeout(() => setActiveProduct(null), 300); // Wait for transition
    };

    const submitReview = async (e) => {
        e.preventDefault();
        if (rating === 0) {
            setSubmitError('Please select a star rating');
            return;
        }

        setSubmitting(true);
        setSubmitError('');

        const localUser = JSON.parse(localStorage.getItem('userData'));

        try {
            const res = await fetch('http://localhost:5000/api/reviews', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: localUser.id,
                    product_id: activeProduct.id,
                    rating: rating,
                    comment: comment.trim()
                })
            });

            const data = await res.json();

            if (data.success) {
                setSubmitSuccess(true);
                // Refresh lists after 1.5 seconds and close modal
                setTimeout(() => {
                    fetchReviewData();
                    handleCloseReviewModal();
                }, 1500);
            } else {
                setSubmitError(data.message || 'Failed to submit review');
            }
        } catch (err) {
            console.error('Error submitting review:', err);
            setSubmitError('Network error. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('en-US', options);
    };

    const renderImage = (imgSrc) => {
        if (!imgSrc) return "https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&h=200&fit=crop";
        if (imgSrc.startsWith('http') || imgSrc.startsWith('data:image')) return imgSrc;
        if (imgSrc.startsWith('/src/assets/') || imgSrc.startsWith('/assets/')) return imgSrc;
        return `http://localhost:5000${imgSrc}`;
    };

    if (loading) {
        return (
            <div className="reviews-loading">
                <Star className="animate-pulse mb-4" size={48} color="#f59e0b" fill="#f59e0b" />
                <p>Loading your reviews...</p>
            </div>
        );
    }

    return (
        <div className="my-reviews-container">
            <div className="reviews-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                    <div className="header-icon-wrapper">
                        <Star size={28} color="#f59e0b" fill="#fef3c7" />
                    </div>
                    <h1>My Reviews</h1>
                </div>
                <p>Rate your past purchases and help others choose the best products</p>
            </div>

            {error && <div className="reviews-error">{error}</div>}

            <div className="reviews-layout">
                {/* Products Waiting for Review */}
                <section className="review-section">
                    <h2 className="section-title">
                        <MessageSquare size={20} />
                        Waiting for Review
                    </h2>

                    {unreviewedProducts.length === 0 ? (
                        <div className="empty-state">
                            <ThumbsUp size={48} color="#cbd5e1" />
                            <p>You've reviewed all your purchases!</p>
                            <button onClick={() => navigate('/shop')} className="secondary-btn">Shop More</button>
                        </div>
                    ) : (
                        <div className="pending-grid">
                            {unreviewedProducts.map(product => (
                                <div key={product.id} className="pending-card">
                                    <div className="pending-image">
                                        <img src={renderImage(product.image_url)} alt={product.name} />
                                    </div>
                                    <div className="pending-info">
                                        <h4>{product.name}</h4>
                                        <p>Purchased on {formatDate(product.order_date)}</p>
                                        <button
                                            className="write-review-btn"
                                            onClick={() => handleOpenReviewModal(product)}
                                        >
                                            Write Review <ChevronRight size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Published Past Reviews */}
                <section className="review-section">
                    <h2 className="section-title">
                        <Star size={20} fill="#64748b" />
                        My Past Reviews
                    </h2>

                    {pastReviews.length === 0 ? (
                        <div className="empty-state">
                            <PackageOpen size={48} color="#cbd5e1" />
                            <p>You haven't written any reviews yet.</p>
                        </div>
                    ) : (
                        <div className="past-reviews-list">
                            {pastReviews.map(review => (
                                <div key={review.id} className="past-review-card">
                                    <div className="past-review-header">
                                        <div className="product-snapshot">
                                            <img src={renderImage(review.product_image)} alt={review.product_name} />
                                            <div>
                                                <h5>{review.product_name}</h5>
                                                <span className="review-date">{formatDate(review.created_at)}</span>
                                            </div>
                                        </div>
                                        <div className="star-display">
                                            {[...Array(5)].map((_, i) => (
                                                <Star
                                                    key={i}
                                                    size={18}
                                                    fill={i < review.rating ? "#f59e0b" : "transparent"}
                                                    color={i < review.rating ? "#f59e0b" : "#cbd5e1"}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                    {review.comment && (
                                        <div className="review-comment">
                                            "{review.comment}"
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            {/* Write Review Modal */}
            {isReviewModalOpen && activeProduct && (
                <div className="modal-overlay" onClick={handleCloseReviewModal}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <button className="close-modal-btn" onClick={handleCloseReviewModal}>
                            <X size={24} />
                        </button>

                        {submitSuccess ? (
                            <div className="success-state">
                                <div className="success-icon">
                                    <ThumbsUp size={48} color="white" />
                                </div>
                                <h3>Thank You!</h3>
                                <p>Your review has been published.</p>
                            </div>
                        ) : (
                            <div className="modal-body">
                                <h3>Review {activeProduct.name}</h3>
                                <div className="modal-product-snapshot">
                                    <img src={renderImage(activeProduct.image_url)} alt={activeProduct.name} />
                                    <span>Purchased {formatDate(activeProduct.order_date)}</span>
                                </div>

                                <form onSubmit={submitReview} className="review-form">
                                    <div className="rating-selector">
                                        <label>Overall Rating</label>
                                        <div className="stars-interactive">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <button
                                                    key={star}
                                                    type="button"
                                                    className="star-btn"
                                                    onMouseEnter={() => setHoverRating(star)}
                                                    onMouseLeave={() => setHoverRating(0)}
                                                    onClick={() => setRating(star)}
                                                >
                                                    <Star
                                                        size={36}
                                                        fill={(hoverRating || rating) >= star ? "#f59e0b" : "transparent"}
                                                        color={(hoverRating || rating) >= star ? "#f59e0b" : "#cbd5e1"}
                                                    />
                                                </button>
                                            ))}
                                        </div>
                                        {rating > 0 && <span className="rating-text">{rating} out of 5 stars</span>}
                                    </div>

                                    <div className="comment-input-group">
                                        <label htmlFor="comment">Written Review (Optional)</label>
                                        <textarea
                                            id="comment"
                                            placeholder="What did you like or dislike about this product?"
                                            value={comment}
                                            onChange={(e) => setComment(e.target.value)}
                                            rows={4}
                                        />
                                    </div>

                                    {submitError && <div className="error-message">{submitError}</div>}

                                    <button
                                        type="submit"
                                        className="submit-btn"
                                        disabled={submitting}
                                    >
                                        {submitting ? 'Submitting...' : (
                                            <>Submit Review <Send size={18} /></>
                                        )}
                                    </button>
                                </form>
                            </div>
                        )}
                    </div>
                </div>
            )}

            <style>{`
                .my-reviews-container {
                    max-width: 1100px;
                    margin: 0 auto;
                    padding: 3rem 5%;
                    font-family: 'Outfit', sans-serif;
                    min-height: 80vh;
                }
                .reviews-loading {
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    align-items: center;
                    height: 60vh;
                    font-size: 1.25rem;
                    color: #64748b;
                    font-weight: 500;
                }
                .reviews-header { margin-bottom: 3rem; }
                .header-icon-wrapper {
                    background: #fef3c7;
                    padding: 0.75rem;
                    borderRadius: 14px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .reviews-header h1 {
                    font-size: 2.5rem;
                    font-weight: 800;
                    color: #0f172a;
                    margin: 0;
                    letter-spacing: -0.5px;
                }
                .reviews-header p {
                    color: #64748b;
                    font-size: 1.1rem;
                    margin-top: 0.5rem;
                }
                
                .reviews-layout {
                    display: grid;
                    grid-template-columns: 1fr;
                    gap: 3rem;
                }
                
                @media (min-width: 900px) {
                    .reviews-layout {
                        grid-template-columns: 1fr 1fr;
                    }
                }

                .section-title {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    font-size: 1.5rem;
                    font-weight: 700;
                    color: #1e293b;
                    margin-bottom: 1.5rem;
                    padding-bottom: 1rem;
                    border-bottom: 2px solid #f1f5f9;
                }

                .empty-state {
                    background: #f8fafc;
                    border-radius: 20px;
                    padding: 4rem 2rem;
                    text-align: center;
                    border: 2px dashed #e2e8f0;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 1rem;
                }
                .empty-state p { color: #64748b; font-size: 1.1rem; margin: 0; }
                
                .secondary-btn {
                    background: white;
                    color: #0f172a;
                    border: 1px solid #cbd5e1;
                    padding: 0.75rem 1.5rem;
                    border-radius: 999px;
                    font-weight: 600;
                    cursor: pointer;
                    margin-top: 0.5rem;
                }

                /* Pending Reviews Grid */
                .pending-grid {
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                }
                .pending-card {
                    display: flex;
                    gap: 1.5rem;
                    background: white;
                    padding: 1.25rem;
                    border-radius: 16px;
                    border: 1px solid #e2e8f0;
                    box-shadow: 0 4px 15px rgba(0,0,0,0.02);
                    transition: transform 0.2s, box-shadow 0.2s;
                    align-items: center;
                }
                .pending-card:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 25px rgba(0,0,0,0.05);
                    border-color: #cbd5e1;
                }
                .pending-image {
                    width: 80px;
                    height: 80px;
                    border-radius: 12px;
                    overflow: hidden;
                    flex-shrink: 0;
                    background: #f1f5f9;
                }
                .pending-image img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }
                .pending-info { flex-grow: 1; }
                .pending-info h4 { margin: 0 0 0.25rem 0; font-size: 1.1rem; color: #0f172a; }
                .pending-info p { margin: 0 0 0.75rem 0; font-size: 0.85rem; color: #64748b; }
                .write-review-btn {
                    display: flex;
                    align-items: center;
                    gap: 0.25rem;
                    background: #fffbeb;
                    color: #d97706;
                    border: 1px solid #fde68a;
                    padding: 0.5rem 1rem;
                    border-radius: 8px;
                    font-weight: 600;
                    font-size: 0.9rem;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .write-review-btn:hover { background: #fef3c7; color: #b45309; }

                /* Past Reviews */
                .past-reviews-list {
                    display: flex;
                    flex-direction: column;
                    gap: 1.25rem;
                }
                .past-review-card {
                    background: white;
                    padding: 1.5rem;
                    border-radius: 16px;
                    border: 1px solid #e2e8f0;
                }
                .past-review-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    margin-bottom: 1rem;
                }
                .product-snapshot {
                    display: flex;
                    gap: 1rem;
                    align-items: center;
                }
                .product-snapshot img {
                    width: 50px;
                    height: 50px;
                    border-radius: 8px;
                    object-fit: cover;
                }
                .product-snapshot h5 { margin: 0 0 0.25rem 0; font-size: 1rem; color: #0f172a; }
                .review-date { font-size: 0.8rem; color: #94a3b8; }
                .star-display { display: flex; gap: 2px; }
                .review-comment {
                    font-size: 0.95rem;
                    color: #334155;
                    line-height: 1.6;
                    background: #f8fafc;
                    padding: 1rem;
                    border-radius: 12px;
                    font-style: italic;
                }

                /* Modal */
                .modal-overlay {
                    position: fixed;
                    top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(15,23,42,0.6);
                    backdrop-filter: blur(4px);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 1000;
                    padding: 1rem;
                }
                .modal-content {
                    background: white;
                    width: 100%;
                    max-width: 500px;
                    border-radius: 24px;
                    padding: 2.5rem;
                    position: relative;
                    box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25);
                }
                .close-modal-btn {
                    position: absolute;
                    top: 1.5rem; right: 1.5rem;
                    background: none;
                    border: none;
                    color: #94a3b8;
                    cursor: pointer;
                    transition: color 0.2s;
                }
                .close-modal-btn:hover { color: #0f172a; }
                
                .modal-body h3 { font-size: 1.5rem; color: #0f172a; margin: 0 0 1.5rem 0; }
                
                .modal-product-snapshot {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    background: #f8fafc;
                    padding: 1rem;
                    border-radius: 12px;
                    margin-bottom: 2rem;
                }
                .modal-product-snapshot img {
                    width: 60px; height: 60px;
                    border-radius: 8px;
                    object-fit: cover;
                }
                .modal-product-snapshot span {
                    font-size: 0.9rem; color: #64748b; font-weight: 500;
                }

                .rating-selector {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 1rem;
                    margin-bottom: 2rem;
                }
                .rating-selector label { font-weight: 600; color: #1e293b; }
                .stars-interactive {
                    display: flex;
                    gap: 0.5rem;
                }
                .star-btn {
                    background: none; border: none; padding: 0; cursor: pointer;
                    transition: transform 0.1s;
                }
                .star-btn:hover { transform: scale(1.1); }
                .rating-text { font-size: 0.9rem; color: #d97706; font-weight: 600; }

                .comment-input-group { margin-bottom: 2rem; }
                .comment-input-group label {
                    display: block; font-weight: 600; color: #1e293b; margin-bottom: 0.5rem;
                }
                .comment-input-group textarea {
                    width: 100%;
                    padding: 1rem;
                    border-radius: 12px;
                    border: 2px solid #e2e8f0;
                    font-family: inherit;
                    font-size: 1rem;
                    resize: vertical;
                    transition: border-color 0.2s;
                    box-sizing: border-box;
                }
                .comment-input-group textarea:focus { outline: none; border-color: #f59e0b; }

                .submit-btn {
                    width: 100%;
                    background: #f59e0b;
                    color: white;
                    border: none;
                    padding: 1rem;
                    border-radius: 12px;
                    font-size: 1.1rem;
                    font-weight: 700;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    gap: 0.5rem;
                    cursor: pointer;
                    transition: background 0.2s;
                }
                .submit-btn:hover:not(:disabled) { background: #d97706; }
                .submit-btn:disabled { background: #fcd34d; cursor: not-allowed; }

                .error-message {
                    color: #dc2626;
                    background: #fee2e2;
                    padding: 0.75rem;
                    border-radius: 8px;
                    margin-bottom: 1.5rem;
                    font-size: 0.9rem;
                    font-weight: 500;
                    text-align: center;
                }

                .success-state {
                    text-align: center;
                    padding: 2rem 0;
                }
                .success-icon {
                    width: 80px; height: 80px;
                    background: #10b981;
                    border-radius: 50%;
                    display: flex; align-items: center; justify-content: center;
                    margin: 0 auto 1.5rem auto;
                }
                .success-state h3 { font-size: 1.75rem; color: #1e293b; margin: 0 0 0.5rem 0; }
                .success-state p { color: #64748b; font-size: 1.1rem; margin: 0; }
            `}</style>
        </div>
    );
};

export default MyReviews;
