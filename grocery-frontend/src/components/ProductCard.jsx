import React from 'react';
import { ShoppingBag, Star, Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

const ProductCard = ({ product }) => {
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const { toggleWishlist, isInWishlist } = useWishlist();

    const isFavorited = isInWishlist(product.id);

    const getImageUrl = (url) => {
        if (!url) return '/assets/placeholder.jpg';
        if (url.startsWith('http') || url.startsWith('data:image')) return url;
        if (url.startsWith('/')) return url;
        return '/' + url;
    };

    const handleWishlistClick = (e) => {
        e.stopPropagation();
        toggleWishlist(product);
    };

    return (
        <div className="shop-product-card" onClick={() => navigate(`/product/${product.id}`)} style={{ cursor: "pointer" }}>
            <div className="product-image">
                <img src={getImageUrl(product.image_url)} alt={product.name} />
                <button
                    className="wishlist-overlay-btn"
                    onClick={handleWishlistClick}
                    style={{
                        position: 'absolute',
                        top: '12px',
                        right: '12px',
                        background: 'white',
                        border: 'none',
                        borderRadius: '50%',
                        width: '36px',
                        height: '36px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                        zIndex: 10,
                        transition: 'transform 0.2s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                >
                    <Heart
                        size={20}
                        color={isFavorited ? "#ef4444" : "#94a3b8"}
                        fill={isFavorited ? "#ef4444" : "transparent"}
                        style={{ transition: 'all 0.3s' }}
                    />
                </button>
                <div className="product-actions">
                    <button
                        className="add-to-cart-btn"
                        onClick={(e) => {
                            e.stopPropagation();
                            addToCart(product);
                            alert(`Added ${product.name} to cart`);
                        }}
                    >
                        <ShoppingBag size={18} />
                        Add to Cart
                    </button>
                </div>
            </div>
            <div className="product-info">
                <span className="category-tag">{product.category_name}</span>
                <h3>{product.name}</h3>
                <div className="rating">
                    <Star size={14} fill="#f59e0b" color="#f59e0b" />
                    <span>{product.rating || "4.5"}</span>
                </div>
                <div className="price-row">
                    <span className="price">${parseFloat(product.price).toFixed(2)}</span>
                    {product.stock_quantity > 0 ? (
                        <span className="stock in">In Stock</span>
                    ) : (
                        <span className="stock out">Out of Stock</span>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProductCard;
