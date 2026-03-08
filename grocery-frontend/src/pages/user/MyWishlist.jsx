import React from 'react';
import { useWishlist } from '../../context/WishlistContext';
import ProductCard from '../../components/ProductCard';
import { Heart, ShoppingBag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const MyWishlist = () => {
    const { wishlistItems, isLoading } = useWishlist();
    const navigate = useNavigate();

    if (isLoading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                Loading your wishlist...
            </div>
        );
    }

    return (
        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "2rem 1rem" }}>
            <h1 style={{ fontSize: "2rem", fontWeight: "bold", marginBottom: "0.5rem", color: "#1e293b" }}>
                My Wishlist <Heart style={{ display: 'inline', color: '#ef4444', fill: '#ef4444' }} />
            </h1>
            <p style={{ color: "#64748b", marginBottom: "2rem" }}>
                You have {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} saved to your wishlist.
            </p>

            {wishlistItems.length === 0 ? (
                <div style={{
                    textAlign: 'center',
                    padding: '4rem 2rem',
                    background: '#f8fafc',
                    borderRadius: '16px',
                    border: '1px dashed #cbd5e1'
                }}>
                    <Heart size={64} style={{ color: '#94a3b8', margin: '0 auto 1.5rem', opacity: 0.5 }} />
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 600, color: '#334155', marginBottom: '1rem' }}>
                        Your wishlist is empty
                    </h2>
                    <p style={{ color: '#64748b', marginBottom: '2rem' }}>
                        Explore our shop and tap the heart icon to save your favorite products here!
                    </p>
                    <button
                        className="primary-btn"
                        onClick={() => navigate('/shop')}
                    >
                        <ShoppingBag size={20} />
                        Browse Products
                    </button>
                </div>
            ) : (
                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
                    gap: "2rem"
                }}>
                    {wishlistItems.map(product => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyWishlist;
