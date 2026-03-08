import React, { useState, useEffect } from 'react';
import {
    Star,
    Trash2,
    EyeOff,
    Eye,
    Search,
    MessageSquare,
    Filter,
    ChevronDown,
    MoreVertical,
    AlertCircle,
    CheckCircle
} from 'lucide-react';

const AdminReviews = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReviews();
    }, []);

    const fetchReviews = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/reviews/all');
            const data = await res.json();
            if (data.success) {
                // Map backend fields to frontend expected fields
                const formattedReviews = data.reviews.map(r => ({
                    id: r.id,
                    customerName: r.customerName || 'Unknown User',
                    productName: r.productName || 'Unknown Product',
                    rating: r.rating,
                    comment: r.comment,
                    date: r.created_at,
                    isHidden: r.is_hidden,
                    avatar: r.customerName ? r.customerName.charAt(0).toUpperCase() : 'U'
                }));
                setReviews(formattedReviews);
            }
        } catch (error) {
            console.error('Failed to fetch reviews:', error);
        } finally {
            setLoading(false);
        }
    };

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedRating, setSelectedRating] = useState('All');

    // Actions
    const handleDeleteReview = async (id) => {
        if (window.confirm('Are you sure you want to delete this review? This action cannot be undone.')) {
            try {
                const res = await fetch(`http://localhost:5000/api/reviews/${id}`, { method: 'DELETE' });
                const data = await res.json();
                if (data.success) {
                    setReviews(reviews.filter(r => r.id !== id));
                }
            } catch (error) {
                console.error('Error deleting review:', error);
            }
        }
    };

    const handleToggleVisibility = async (id) => {
        const review = reviews.find(r => r.id === id);
        if (!review) return;
        try {
            const res = await fetch(`http://localhost:5000/api/reviews/${id}/visibility`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ is_hidden: !review.isHidden })
            });
            const data = await res.json();
            if (data.success) {
                setReviews(reviews.map(r => r.id === id ? { ...r, isHidden: !r.isHidden } : r));
            }
        } catch (error) {
            console.error('Error toggling visibility:', error);
        }
    };
    const filteredReviews = reviews.filter(review => {
        const matchesSearch = review.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            review.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            review.comment.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRating = selectedRating === 'All' || review.rating.toString() === selectedRating;
        return matchesSearch && matchesRating;
    });

    const RatingStars = ({ rating }) => (
        <div style={{ display: 'flex', gap: '2px' }}>
            {[1, 2, 3, 4, 5].map(star => (
                <Star
                    key={star}
                    size={14}
                    fill={star <= rating ? "#f59e0b" : "none"}
                    color={star <= rating ? "#f59e0b" : "#cbd5e1"}
                />
            ))}
        </div>
    );

    return (
        <div>
            <div style={{ marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '1.875rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: '0.5rem' }}>
                    Reviews Management
                </h1>
                <p style={{ color: 'var(--text-light)', fontSize: '1rem' }}>
                    Monitor customer feedback and moderate inappropriate content.
                </p>
            </div>

            {/* Stats Bar */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1.5rem',
                marginBottom: '2rem'
            }}>
                <div className="premium-card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '0.75rem', borderRadius: '12px', background: '#3b82f615', color: 'var(--primary)' }}>
                        <MessageSquare size={20} />
                    </div>
                    <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: 500 }}>Total Reviews</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{reviews.length}</div>
                    </div>
                </div>
                <div className="premium-card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '0.75rem', borderRadius: '12px', background: '#f59e0b15', color: '#f59e0b' }}>
                        <Star size={20} />
                    </div>
                    <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: 500 }}>Avg. Rating</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                            {(reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length || 0).toFixed(1)}
                        </div>
                    </div>
                </div>
                <div className="premium-card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '0.75rem', borderRadius: '12px', background: '#ef444415', color: '#ef4444' }}>
                        <EyeOff size={20} />
                    </div>
                    <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: 500 }}>Hidden</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{reviews.filter(r => r.isHidden).length}</div>
                    </div>
                </div>
            </div>

            {/* Controls */}
            <div className="premium-card" style={{ padding: '1rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{
                    display: 'flex', alignItems: 'center', background: 'var(--bg-color)',
                    padding: '0.6rem 1rem', borderRadius: '10px', flex: 1, border: '1px solid var(--border-color)'
                }}>
                    <Search size={18} style={{ color: 'var(--text-light)', marginRight: '0.75rem' }} />
                    <input
                        type="text"
                        placeholder="Search by customer, product, or keyword..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ border: 'none', background: 'transparent', width: '100%', outline: 'none', fontSize: '0.9rem' }}
                    />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-light)', fontSize: '0.9rem' }}>
                        <Filter size={16} /> Filter:
                    </div>
                    <select
                        value={selectedRating}
                        onChange={(e) => setSelectedRating(e.target.value)}
                        style={{
                            padding: '0.6rem 1rem',
                            borderRadius: '10px',
                            border: '1px solid var(--border-color)',
                            background: 'var(--bg-color)',
                            outline: 'none',
                            fontSize: '0.9rem',
                            cursor: 'pointer'
                        }}
                    >
                        <option value="All">All Ratings</option>
                        <option value="5">5 Stars</option>
                        <option value="4">4 Stars</option>
                        <option value="3">3 Stars</option>
                        <option value="2">2 Stars</option>
                        <option value="1">1 Star</option>
                    </select>
                </div>
            </div>

            {/* Reviews Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
                {filteredReviews.length > 0 ? filteredReviews.map(review => (
                    <div key={review.id} className="premium-card" style={{
                        padding: '1.5rem',
                        opacity: review.isHidden ? 0.6 : 1,
                        position: 'relative',
                        border: review.isHidden ? '1px dashed var(--border-color)' : '1px solid var(--border-color)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{
                                    width: '45px',
                                    height: '45px',
                                    borderRadius: '12px',
                                    background: 'linear-gradient(135deg, var(--primary) 0%, #4f46e5 100%)',
                                    color: 'white',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: 700,
                                    fontSize: '1.1rem'
                                }}>
                                    {review.avatar}
                                </div>
                                <div>
                                    <div style={{ fontWeight: 600, color: 'var(--text-dark)' }}>{review.customerName}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>
                                        {new Date(review.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                                    </div>
                                </div>
                            </div>
                            <RatingStars rating={review.rating} />
                        </div>

                        <div style={{ marginBottom: '1rem' }}>
                            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--primary)', marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                {review.productName}
                            </div>
                            <p style={{ fontSize: '0.925rem', color: 'var(--text-medium)', lineHeight: '1.6', fontStyle: 'italic' }}>
                                "{review.comment}"
                            </p>
                        </div>

                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            paddingTop: '1rem',
                            borderTop: '1px solid var(--border-color)'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                {review.isHidden ? (
                                    <span style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <AlertCircle size={12} /> Hidden from public
                                    </span>
                                ) : (
                                    <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <CheckCircle size={12} /> Visible to public
                                    </span>
                                )}
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button
                                    onClick={() => handleToggleVisibility(review.id)}
                                    style={{
                                        padding: '0.5rem',
                                        borderRadius: '8px',
                                        background: 'var(--bg-color)',
                                        color: review.isHidden ? 'var(--primary)' : 'var(--text-light)',
                                        border: '1px solid var(--border-color)'
                                    }}
                                    title={review.isHidden ? "Show Review" : "Hide Review"}
                                >
                                    {review.isHidden ? <Eye size={18} /> : <EyeOff size={18} />}
                                </button>
                                <button
                                    onClick={() => handleDeleteReview(review.id)}
                                    style={{
                                        padding: '0.5rem',
                                        borderRadius: '8px',
                                        background: '#ef444410',
                                        color: '#ef4444',
                                        border: '1px solid #ef444420'
                                    }}
                                    title="Delete Review"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    </div>
                )) : (
                    <div style={{
                        gridColumn: '1 / -1',
                        padding: '4rem',
                        textAlign: 'center',
                        background: 'var(--surface-color)',
                        borderRadius: '16px',
                        border: '1px dashed var(--border-color)'
                    }}>
                        <MessageSquare size={48} style={{ margin: '0 auto', marginBottom: '1rem', opacity: 0.3 }} />
                        <h3 style={{ color: 'var(--text-dark)', marginBottom: '0.5rem' }}>No reviews found</h3>
                        <p style={{ color: 'var(--text-light)' }}>Try adjusting your search or filters.</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default AdminReviews;
