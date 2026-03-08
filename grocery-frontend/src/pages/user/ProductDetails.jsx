import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Star,
    Minus,
    Plus,
    ShoppingBag,
    Heart,
    Truck,
    ShieldCheck,
    ChevronRight,
    Loader2,
} from "lucide-react";
import brownEggsImg from "../../assets/brown-eggs.jpg";
import brownEggsImg2 from "../../assets/brownegg_img2.jpg";
import brownEggsImg3 from "../../assets/brownagg_img3.jpg";
import wholeMilkImg2 from "../../assets/wholemile_img2.jpg";
import wholeMilkImg3 from "../../assets/wholemilk_img3.jpg";
import sourdoughImg2 from "../../assets/SourdoughBread_img2.jpg";
import sourdoughImg3 from "../../assets/SourdoughBread_img3.jpg";
import seedlessGrapesImg2 from "../../assets/seadlessgrapes_img2.jpg";
import seedlessGrapesImg3 from "../../assets/seadlessgrapes_img3.jpg";
import redApplesImg2 from "../../assets/redapples_img2.jpg";
import redApplesImg3 from "../../assets/redapples_img3.jpg";
import freshCarrotsImg2 from "../../assets/freshcarrot_img2.jpg";
import freshCarrotsImg3 from "../../assets/fresh_carrot_img3.jpg";
import organicTomatoesImg2 from "../../assets/OrganicTomatoes_img2.jpg";
import organicTomatoesImg3 from "../../assets/OrganicTomatoes_img3.jpg";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";

const ProductDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const { toggleWishlist, isInWishlist } = useWishlist();

    const [product, setProduct] = useState(null);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [activeImageIndex, setActiveImageIndex] = useState(0);

    useEffect(() => {
        const fetchProductDetails = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await fetch(`http://localhost:5000/api/products/${id}`);
                const data = await res.json();

                if (data.success) {
                    setProduct(data.product);
                    setRelatedProducts(data.relatedProducts || []);
                    setQuantity(1); // Reset quantity when loading new product
                    setActiveImageIndex(0); // Reset image gallery index
                } else {
                    setError(data.message || "Failed to load product");
                }
            } catch (err) {
                console.error("Error fetching product:", err);
                setError("Network error occurred");
            } finally {
                setLoading(false);
            }
        };

        fetchProductDetails();
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [id]);

    const handleDecreaseQuantity = () => {
        if (quantity > 1) {
            setQuantity(quantity - 1);
        }
    };

    const handleIncreaseQuantity = () => {
        if (product && quantity < product.stock_quantity) {
            setQuantity(quantity + 1);
        }
    };

    const handleAddToCart = () => {
        addToCart(product, quantity);
        alert(`Added ${quantity} x ${product.name} to cart!`);
    };

    const resolveImageUrl = (imgStr) => {
        if (!imgStr) return "https://via.placeholder.com/600x600?text=No+Image";
        if (imgStr.startsWith('http') || imgStr.startsWith('data:image')) return imgStr;
        return imgStr.startsWith('/') ? imgStr : '/' + imgStr;
    };

    const getImageUrl = (prod) => {
        if (!prod) return "";
        return resolveImageUrl(prod.image_url);
    };

    const getProductGallery = (prod) => {
        if (!prod) return [];

        // Map local asset names to their logical suffixes for gallery
        const assetMap = {
            "Organic Tomatoes": ["OrganicTomatoes_img2.jpg", "OrganicTomatoes_img3.jpg"],
            "Fresh Carrots": ["freshcarrot_img2.jpg", "fresh_carrot_img3.jpg"],
            "Red Apples": ["redapples_img2.jpg", "redapples_img3.jpg"],
            "Seedless Grapes": ["seadlessgrapes_img2.jpg", "seadlessgrapes_img3.jpg"],
            "Brown Eggs (12pk)": ["brownegg_img2.jpg", "brownagg_img3.jpg"],
            "Sourdough Bread": ["SourdoughBread_img2.jpg", "SourdoughBread_img3.jpg"],
            "Whole Milk": ["wholemile_img2.jpg", "wholemilk_img3.jpg"]
        };

        const staticGallery = assetMap[prod.name] || [];
        const gallery = [getImageUrl(prod)];

        staticGallery.forEach(img => {
            gallery.push(`/assets/${img}`);
        });

        return gallery;
    };

    const galleryImages = getProductGallery(product);

    if (loading) {
        return (
            <div className="pd-loading-container">
                <Loader2 size={48} className="animate-spin text-indigo-500" />
                <h2>Loading Product...</h2>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="pd-error-container">
                <h2>Oops! Product not found.</h2>
                <p>{error}</p>
                <button onClick={() => navigate("/shop")} className="pd-back-home-btn">
                    Back to Shop
                </button>
            </div>
        );
    }

    return (
        <div className="product-details-page">
            {/* Navigation Breadcrumb */}
            <div className="pd-breadcrumb-container">
                <div className="pd-container">
                    <button onClick={() => navigate("/shop")} className="pd-back-btn">
                        <ArrowLeft size={20} /> Back to Shop
                    </button>
                    <div className="pd-breadcrumbs">
                        <span onClick={() => navigate("/home")}>Home</span>
                        <ChevronRight size={14} />
                        <span onClick={() => navigate("/shop")}>Shop</span>
                        <ChevronRight size={14} />
                        <span className="current">{product.category_name}</span>
                    </div>
                </div>
            </div>

            <main className="pd-container py-8">
                {/* Top Section: Image and Info */}
                <div className="pd-main-layout">
                    {/* Left: Image Gallery */}
                    <div className="pd-image-section">
                        <div className="pd-main-image-wrapper">
                            <img
                                src={galleryImages[activeImageIndex]}
                                alt={product.name}
                                className="pd-main-image"
                            />
                            <button
                                className="pd-wishlist-btn-large"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    toggleWishlist(product);
                                }}
                            >
                                <Heart
                                    size={24}
                                    fill={isInWishlist(product.id) ? "#ef4444" : "transparent"}
                                    color={isInWishlist(product.id) ? "#ef4444" : "currentColor"}
                                />
                            </button>
                        </div>
                        {/* Thumbnail Placeholders */}
                        {galleryImages.length > 1 && (
                            <div className="pd-thumbnail-list">
                                {galleryImages.map((img, idx) => (
                                    <div
                                        key={idx}
                                        className={`pd-thumbnail ${activeImageIndex === idx ? "active" : ""}`}
                                        onClick={() => setActiveImageIndex(idx)}
                                    >
                                        <img
                                            src={img}
                                            alt={`img${idx + 1}`}
                                            style={
                                                activeImageIndex !== idx
                                                    ? { filter: "grayscale(100%) opacity(50%)" }
                                                    : {}
                                            }
                                        />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Right: Product Info */}
                    <div className="pd-info-section">
                        <div className="pd-category-label">{product.category_name}</div>
                        <h1 className="pd-product-title">{product.name}</h1>

                        <div className="pd-rating-row">
                            <div className="pd-stars">
                                {[...Array(5)].map((_, i) => (
                                    <Star
                                        key={i}
                                        size={18}
                                        fill={
                                            i < Math.floor(product.rating || 4.5)
                                                ? "#f59e0b"
                                                : "transparent"
                                        }
                                        color={
                                            i < Math.floor(product.rating || 4.5)
                                                ? "#f59e0b"
                                                : "#cbd5e1"
                                        }
                                    />
                                ))}
                            </div>
                            <span className="pd-rating-text">
                                {product.rating || "4.5"} (128 reviews)
                            </span>
                        </div>

                        <div className="pd-price-row">
                            <span className="pd-price-current">
                                ${parseFloat(product.price).toFixed(2)}
                            </span>
                        </div>

                        <p className="pd-description">
                            Experience the freshness and premium quality of our carefully
                            selected {product.name}. Sourced directly from trusted local farms
                            to ensure the highest nutritional value for you and your family.
                        </p>

                        <div className="pd-stock-status">
                            {product.stock_quantity > 0 ? (
                                <span className="in-stock">
                                    <span className="dot bg-green"></span> In Stock (
                                    {product.stock_quantity} available)
                                </span>
                            ) : (
                                <span className="out-of-stock">
                                    <span className="dot bg-red"></span> Out of Stock
                                </span>
                            )}
                        </div>

                        <hr className="pd-divider" />

                        <div className="pd-actions-row">
                            <div className="pd-quantity-selector">
                                <button
                                    onClick={handleDecreaseQuantity}
                                    disabled={quantity <= 1}
                                >
                                    <Minus size={18} />
                                </button>
                                <input type="number" value={quantity} readOnly />
                                <button
                                    onClick={handleIncreaseQuantity}
                                    disabled={quantity >= product.stock_quantity}
                                >
                                    <Plus size={18} />
                                </button>
                            </div>

                            <button
                                className="pd-add-cart-btn"
                                onClick={handleAddToCart}
                                disabled={product.stock_quantity === 0}
                            >
                                <ShoppingBag size={20} />
                                {product.stock_quantity > 0 ? "Add to Cart" : "Sold Out"}
                            </button>
                        </div>

                        <div className="pd-features-list">
                            <div className="pd-feature-item">
                                <Truck size={20} className="text-indigo" />
                                <span>Free delivery on orders over $50</span>
                            </div>
                            <div className="pd-feature-item">
                                <ShieldCheck size={20} className="text-green" />
                                <span>100% Quality Guarantee</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Section: Tabs & Related Products */}
                <div className="pd-bottom-layout mt-12">
                    {/* Reviews Section */}
                    <div className="pd-reviews-section">
                        <h2 className="pd-section-title">Customer Reviews</h2>
                        <div className="pd-reviews-summary">
                            <div className="pd-big-rating">
                                <span className="score">{product.rating || "4.5"}</span>
                                <span className="out-of">/5</span>
                            </div>
                            <div className="pd-stars-summary">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} size={20} fill="#f59e0b" color="#f59e0b" />
                                ))}
                            </div>
                            <span className="text-slate-500">Based on 128 reviews</span>
                        </div>

                        <div className="pd-reviews-list">
                            {[
                                {
                                    name: "Sarah M.",
                                    date: "2 days ago",
                                    comment:
                                        "Absolutely fresh and high quality. Will definitely order again!",
                                },
                                {
                                    name: "David K.",
                                    date: "1 week ago",
                                    comment:
                                        "Great packaging and fast delivery. The taste is incredibly authentic.",
                                },
                                {
                                    name: "Emma L.",
                                    date: "2 weeks ago",
                                    comment:
                                        "Very good value for the price. Highly recommended for daily use.",
                                },
                            ].map((review, idx) => (
                                <div key={idx} className="pd-review-card">
                                    <div className="pd-review-header">
                                        <div className="pd-reviewer">
                                            <div className="pd-avatar">{review.name.charAt(0)}</div>
                                            <div className="pd-reviewer-info">
                                                <h5>{review.name}</h5>
                                                <span>{review.date}</span>
                                            </div>
                                        </div>
                                        <div className="pd-stars">
                                            {[...Array(5)].map((_, i) => (
                                                <Star
                                                    key={i}
                                                    size={14}
                                                    fill="#f59e0b"
                                                    color="#f59e0b"
                                                />
                                            ))}
                                        </div>
                                    </div>
                                    <p>{review.comment}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Related Products */}
                    <div className="pd-related-section">
                        <h2 className="pd-section-title text-left">You Might Also Like</h2>
                        {relatedProducts.length > 0 ? (
                            <div className="pd-related-grid">
                                {relatedProducts.map((rel) => (
                                    <div
                                        key={rel.id}
                                        className="pd-related-card"
                                        onClick={() => navigate(`/product/${rel.id}`)}
                                    >
                                        <div className="pd-related-img-box">
                                            <img src={getImageUrl(rel)} alt={rel.name} />
                                        </div>
                                        <div className="pd-related-info">
                                            <span className="category">{rel.category_name}</span>
                                            <h4>{rel.name}</h4>
                                            <div className="price-row">
                                                <span className="price">
                                                    ${parseFloat(rel.price).toFixed(2)}
                                                </span>
                                                <div className="rating">
                                                    <Star size={12} fill="#f59e0b" color="#f59e0b" />
                                                    <span>{rel.rating || "4.5"}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="pd-no-related">No related products found.</p>
                        )}
                    </div>
                </div>
            </main>

            <style>{`
        .product-details-page { background: #f8fafc; min-height: 100vh; font-family: 'Outfit', sans-serif; padding-bottom: 5rem; }
        .pd-container { max-width: 1280px; margin: 0 auto; padding: 0 5%; }
        
        /* Loading & Error */
        .pd-loading-container, .pd-error-container { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 60vh; gap: 1rem; color: #0f172a; }
        .text-indigo-500 { color: #6366f1; }
        .pd-back-home-btn { padding: 0.8rem 2rem; background: #6366f1; color: white; border-radius: 12px; font-weight: 600; border: none; cursor: pointer; }
        
        /* Breadcrumb */
        .pd-breadcrumb-container { background: white; border-bottom: 1px solid #e2e8f0; padding: 1rem 0; }
        .pd-breadcrumb-container .pd-container { display: flex; justify-content: space-between; align-items: center; }
        .pd-back-btn { display: flex; align-items: center; gap: 0.5rem; background: transparent; border: none; color: #475569; font-weight: 600; cursor: pointer; transition: color 0.2s; }
        .pd-back-btn:hover { color: #0f172a; }
        .pd-breadcrumbs { display: flex; align-items: center; gap: 0.5rem; font-size: 0.875rem; color: #64748b; }
        .pd-breadcrumbs span { cursor: pointer; transition: color 0.2s; }
        .pd-breadcrumbs span:hover { color: #6366f1; }
        .pd-breadcrumbs span.current { color: #0f172a; font-weight: 600; cursor: default; }

        /* Main Layout */
        .pd-main-layout { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; background: white; padding: 3rem; border-radius: 30px; box-shadow: 0 20px 40px rgba(0,0,0,0.03); }
        
        /* Image Section */
        .pd-image-section { display: flex; flex-direction: column; gap: 1.5rem; }
        .pd-main-image-wrapper { width: 100%; aspect-ratio: 1; border-radius: 24px; overflow: hidden; position: relative; background: #f1f5f9; }
        .pd-main-image { width: 100%; height: 100%; object-fit: cover; }
        .pd-wishlist-btn-large { position: absolute; top: 20px; right: 20px; width: 54px; height: 54px; border-radius: 16px; background: white; color: #64748b; display: flex; align-items: center; justify-content: center; border: none; box-shadow: 0 10px 25px rgba(0,0,0,0.1); cursor: pointer; transition: all 0.2s; }
        .pd-wishlist-btn-large:hover { color: #ef4444; transform: scale(1.05); }
        .pd-thumbnail-list { display: flex; gap: 1rem; }
        .pd-thumbnail { width: 80px; height: 80px; border-radius: 16px; overflow: hidden; border: 2px solid transparent; cursor: pointer; opacity: 0.7; transition: all 0.2s; }
        .pd-thumbnail.active { border-color: #6366f1; opacity: 1; }
        .pd-thumbnail img { width: 100%; height: 100%; object-fit: cover; }

        /* Info Section */
        .pd-info-section { display: flex; flex-direction: column; }
        .pd-category-label { color: #6366f1; font-weight: 800; font-size: 0.875rem; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 0.5rem; }
        .pd-product-title { font-size: 2.5rem; font-weight: 800; color: #0f172a; line-height: 1.2; margin-bottom: 1rem; }
        .pd-rating-row { display: flex; align-items: center; gap: 1rem; margin-bottom: 2rem; }
        .pd-stars { display: flex; gap: 0.25rem; }
        .pd-rating-text { color: #64748b; font-weight: 500; }
        
        .pd-price-row { margin-bottom: 1.5rem; }
        .pd-price-current { font-size: 2.5rem; font-weight: 800; color: #0f172a; }
        
        .pd-description { font-size: 1.1rem; color: #475569; line-height: 1.6; margin-bottom: 2rem; }
        
        .pd-stock-status { margin-bottom: 2rem; font-weight: 600; font-size: 0.95rem; }
        .in-stock { color: #16a34a; display: flex; align-items: center; gap: 0.5rem; }
        .out-of-stock { color: #ef4444; display: flex; align-items: center; gap: 0.5rem; }
        .dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; }
        .bg-green { background: #16a34a; }
        .bg-red { background: #ef4444; }

        .pd-divider { border: 0; border-top: 1px solid #e2e8f0; margin-bottom: 2rem; }

        /* Actions */
        .pd-actions-row { display: flex; gap: 1.5rem; margin-bottom: 2.5rem; }
        .pd-quantity-selector { display: flex; align-items: center; background: #f1f5f9; border-radius: 16px; padding: 0.5rem; }
        .pd-quantity-selector button { width: 40px; height: 40px; border-radius: 12px; border: none; background: white; color: #0f172a; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s; }
        .pd-quantity-selector button:disabled { opacity: 0.5; cursor: not-allowed; }
        .pd-quantity-selector button:not(:disabled):hover { background: #e2e8f0; }
        .pd-quantity-selector input { width: 50px; text-align: center; font-size: 1.1rem; font-weight: 700; color: #0f172a; background: transparent; border: none; outline: none; }
        
        .pd-add-cart-btn { flex: 1; display: flex; align-items: center; justify-content: center; gap: 0.75rem; background: #0f172a; color: white; border: none; border-radius: 16px; font-size: 1.1rem; font-weight: 700; cursor: pointer; transition: all 0.2s; box-shadow: 0 10px 25px rgba(15,23,42,0.2); }
        .pd-add-cart-btn:hover:not(:disabled) { background: #6366f1; transform: translateY(-3px); box-shadow: 0 15px 30px rgba(99,102,241,0.3); }
        .pd-add-cart-btn:disabled { background: #cbd5e1; cursor: not-allowed; box-shadow: none; }

        /* Features */
        .pd-features-list { display: flex; flex-direction: column; gap: 1rem; }
        .pd-feature-item { display: flex; align-items: center; gap: 1rem; padding: 1rem; background: #f8fafc; border-radius: 16px; font-weight: 600; color: #334155; }
        .text-indigo { color: #6366f1; }
        .text-green { color: #10b981; }

        /* Bottom Section */
        .pd-bottom-layout { display: grid; grid-template-columns: 320px 1fr; gap: 2.5rem; }
        .pd-section-title { font-size: 1.5rem; font-weight: 800; color: #0f172a; margin-bottom: 2rem; text-align: center; }
        .pd-section-title.text-left { text-align: left; margin-left: 0.5rem; }
        
        /* Reviews */
        .pd-reviews-section { background: white; padding: 2.5rem 2rem; border-radius: 24px; box-shadow: 0 4px 20px rgba(0,0,0,0.03); display: flex; flex-direction: column; }
        .pd-reviews-summary { display: flex; flex-direction: column; align-items: center; gap: 0.2rem; padding-bottom: 2rem; border-bottom: 1px dashed #e2e8f0; margin-bottom: 1.5rem; }
        .pd-big-rating { display: flex; align-items: baseline; justify-content: center; margin-bottom: 0.5rem; }
        .pd-big-rating .score { font-size: 4.5rem; font-weight: 900; color: #0f172a; line-height: 1; letter-spacing: -2px; }
        .pd-big-rating .out-of { font-size: 1.5rem; color: #64748b; font-weight: 700; margin-left: 0.2rem; display: flex; align-items: flex-end; padding-bottom: 8px;}
        .pd-stars-summary { display: flex; gap: 0.25rem; }
        .text-slate-500 { font-size: 0.85rem; font-weight: 500; margin-top: 0.5rem; color: #475569; }
        
        .pd-reviews-list { display: flex; flex-direction: column; gap: 2rem; }
        .pd-review-card { padding-bottom: 2rem; border-bottom: 1px dashed #e2e8f0; }
        .pd-review-card:last-child { border-bottom: none; padding-bottom: 0; }
        .pd-review-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem; }
        .pd-reviewer { display: flex; align-items: center; gap: 1rem; }
        .pd-avatar { width: 44px; height: 44px; min-width: 44px; border-radius: 50%; background: #eef2ff; color: #4f46e5; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1.1rem; }
        .pd-reviewer-info { display: flex; flex-direction: column; gap: 0.1rem; }
        .pd-reviewer h5 { font-size: 1rem; font-weight: 800; color: #0f172a; margin: 0; line-height: 1.2; }
        .pd-reviewer span { font-size: 0.8rem; color: #94a3b8; font-weight: 500; }
        .pd-review-card p { color: #475569; font-size: 0.88rem; line-height: 1.6; margin: 0; }

        /* Related Products Container */
        .pd-related-section { background: white; padding: 2.5rem; border-radius: 24px; box-shadow: 0 4px 20px rgba(0,0,0,0.03); }
        .pd-related-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 1.5rem; }
        .pd-no-related { color: #64748b; font-size: 1rem; }
        
        /* Related Product Card */
        .pd-related-card { border: 1px solid #f1f5f9; border-radius: 20px; transition: all 0.2s; cursor: pointer; background: white; overflow: hidden; }
        .pd-related-card:hover { transform: translateY(-3px); box-shadow: 0 12px 24px rgba(0,0,0,0.04); border-color: #cbd5e1; }
        .pd-related-img-box { width: 100%; height: 160px; overflow: hidden; }
        .pd-related-img-box img { width: 100%; height: 100%; object-fit: cover; }
        .pd-related-info { padding: 1.25rem 1rem; }
        .pd-related-info .category { color: #6366f1; font-size: 0.65rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; }
        .pd-related-info h4 { font-size: 1.1rem; font-weight: 800; color: #0f172a; margin: 0.4rem 0 1rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .pd-related-info .price-row { display: flex; justify-content: space-between; align-items: center; }
        .pd-related-info .price { font-weight: 900; color: #0f172a; font-size: 1.2rem; }
        .pd-related-info .rating { display: flex; align-items: center; gap: 0.25rem; font-size: 0.75rem; font-weight: 700; color: #475569; }

        @media (max-width: 1024px) {
          .pd-bottom-layout { grid-template-columns: 1fr; }
        }
        @media (max-width: 768px) {
          .pd-main-layout { grid-template-columns: 1fr; padding: 1.5rem; gap: 2rem; }
          .pd-product-title, .pd-price-current { font-size: 2rem; }
          .pd-actions-row { flex-direction: column; }
        }
      `}</style>
        </div>
    );
};

export default ProductDetails;
