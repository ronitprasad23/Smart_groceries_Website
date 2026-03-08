import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  LogOut,
  User,
  Heart,
  Settings,
  ShoppingCart,
  Search,
  Bell,
  ChevronRight,
  Star,
  Plus,
  Flame,
  Sparkles,
  Tag,
  Package,
  ChevronDown,
  Apple,
  Milk,
  Wheat,
  Carrot,
} from "lucide-react";

import brownEggsImg from "../../assets/brown-eggs.jpg";
import { useCart } from "../../context/CartContext";
import ProductCard from "../../components/ProductCard";


const UserHome = () => {
  const navigate = useNavigate();
  const { totals } = useCart();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const userData = JSON.parse(localStorage.getItem("userData")) || {
    name: "Customer",
  };

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          fetch("http://localhost:5000/api/products"),
          fetch("http://localhost:5000/api/products/categories"),
        ]);
        const prodData = await prodRes.json();
        const catData = await catRes.json();

        if (prodData.success) setProducts(prodData.products);
        if (catData.success) setCategories(catData.categories);
      } catch (error) {
        console.error("Error fetching home data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("userToken");
    localStorage.removeItem("userData");
    localStorage.removeItem("isUserAuthenticated");
    alert("Logged out successfully");
    navigate("/user-login");
  };

  const addToCart = (product) => {
    alert(`${product.name} added to cart!`);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f8fafc",
        fontFamily: "'Outfit', sans-serif",
        paddingBottom: "5rem",
      }}
    >
      {/* Nav Bar */}
      <nav
        style={{
          height: "80px",
          background: "rgba(255, 255, 255, 0.8)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid #f1f5f9",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 5%",
          position: "sticky",
          top: 0,
          zIndex: 1000,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div
            style={{
              width: "45px",
              height: "45px",
              background: "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
              borderRadius: "14px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              boxShadow: "0 8px 16px -4px rgba(99, 102, 241, 0.3)",
              cursor: "pointer",
              position: "relative"
            }}
            onClick={() => navigate('/cart')}
          >
            <ShoppingCart size={24} />
            {totals.itemCount > 0 && (
              <span style={{
                position: "absolute",
                top: -6,
                right: -6,
                background: "#ef4444",
                color: "white",
                fontSize: "12px",
                fontWeight: "bold",
                borderRadius: "50%",
                width: "20px",
                height: "20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}>
                {totals.itemCount}
              </span>
            )}
          </div>
          <span
            style={{
              fontWeight: 800,
              fontSize: "1.4rem",
              color: "#0f172a",
              letterSpacing: "-0.8px",
            }}
          >
            SmartGrocery
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "2.5rem" }}>
          <div
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
            }}
          >
            <Search
              size={18}
              style={{ position: "absolute", left: "16px", color: "#94a3b8" }}
            />
            <input
              type="text"
              placeholder="Search fresh products..."
              style={{
                padding: "0.8rem 1.5rem 0.8rem 3.2rem",
                borderRadius: "16px",
                border: "1px solid #e2e8f0",
                width: "400px",
                outline: "none",
                fontSize: "0.95rem",
                background: "#f8fafc",
                transition: "all 0.3s",
              }}
            />
          </div>

          <div
            style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}
          >
            <div style={{ display: "flex", gap: "1rem" }}>
              <div
                className="nav-icon"
                onClick={() => navigate('/my-reviews')}
                title="My Reviews"
                style={{ cursor: 'pointer' }}
              >
                <Star size={22} color="#f59e0b" fill="#fef3c7" />
              </div>
              <div
                className="nav-icon"
                onClick={() => navigate('/my-orders')}
                title="My Orders"
                style={{ cursor: 'pointer' }}
              >
                <Package size={22} color="#64748b" />
              </div>
              <div
                className="nav-icon"
                onClick={() => navigate('/wishlist')}
                title="My Wishlist"
                style={{ cursor: 'pointer' }}
              >
                <Heart size={22} color="#ef4444" fill="#fef2f2" />
              </div>
              <div className="nav-icon" style={{ position: "relative" }}>
                <Bell size={22} color="#64748b" />
                <div
                  style={{
                    position: "absolute",
                    top: -2,
                    right: -2,
                    width: "8px",
                    height: "8px",
                    background: "#ef4444",
                    borderRadius: "50%",
                    border: "2px solid white",
                  }}
                />
              </div>
            </div>
            <div
              style={{ height: "30px", width: "1px", background: "#e2e8f0" }}
            />
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                cursor: "pointer",
              }}
            >
              <div style={{ textAlign: "right" }}>
                <div
                  style={{
                    fontSize: "0.875rem",
                    fontWeight: 700,
                    color: "#1e293b",
                  }}
                >
                  {userData.name}
                </div>
                <div
                  style={{
                    fontSize: "0.7rem",
                    color: "#64748b",
                    fontWeight: 600,
                    textTransform: "uppercase",
                  }}
                >
                  Customer
                </div>
              </div>
              <div
                style={{
                  width: "42px",
                  height: "42px",
                  borderRadius: "14px",
                  background:
                    "linear-gradient(135deg, #e0e7ff 0%, #f3e8ff 100%)",
                  color: "#6366f1",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  border: "2px solid white",
                  boxShadow: "0 4px 10px rgba(0,0,0,0.05)",
                }}
                onClick={() => navigate('/profile')}
                title="View Profile"
              >
                {userData.name.charAt(0).toUpperCase()}
              </div>
            </div>
            <button onClick={handleLogout} className="logout-btn">
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </nav>

      <main style={{ padding: "2rem 5%" }}>
        {/* Special Offers Hero */}
        <section style={{ marginBottom: "4rem" }}>
          <div className="bg-animate-gradient"
            style={{
              background: "linear-gradient(260deg, #1e293b 0%, #334155 100%)",
              backgroundSize: "200% 200%",
              borderRadius: "35px",
              padding: "5rem",
              color: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              position: "relative",
              overflow: "hidden",
              boxShadow: "0 25px 50px -12px rgba(0,0,0,0.15)",
              minHeight: "560px",
            }}
          >
            <div className="slide-in-left" style={{ maxWidth: "600px", zIndex: 1 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  marginBottom: "1.5rem",
                }}
              >
                <span
                  style={{
                    background: "#f59e0b",
                    padding: "4px 12px",
                    borderRadius: "20px",
                    fontSize: "0.75rem",
                    fontWeight: 800,
                  }}
                >
                  FLASH SALE
                </span>
                <span
                  style={{
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    opacity: 0.9,
                    display: "flex",
                    alignItems: "center",
                    gap: "0.4rem"
                  }}
                >
                  Ending in
                  <span className="timer-box">02</span>:
                  <span className="timer-box">45</span>:
                  <span className="timer-box">12</span>
                </span>
              </div>
              <h1
                style={{
                  fontSize: "4.2rem",
                  fontWeight: 800,
                  lineHeight: 1,
                  marginBottom: "2rem",
                  letterSpacing: "-2px",
                }}
              >
                Quality Food <br />{" "}
                <span style={{ color: "#a855f7" }}>For Your Home</span>
              </h1>
              <p
                style={{
                  fontSize: "1.25rem",
                  opacity: 0.9,
                  marginBottom: "3rem",
                  lineHeight: 1.6,
                }}
              >
                Get 25% OFF on all organic vegetables and dairy products.
                Guaranteed fresh from local farms to your kitchen.
              </p>
              <div className="fade-in-up delay-200" style={{ display: "flex", gap: "1.5rem" }}>
                <button
                  className="primary-btn hero-btn"
                  onClick={() => navigate("/shop")}
                >
                  Shop Now <ShoppingBag size={20} />
                </button>
                <button
                  className="secondary-btn hero-btn"
                  onClick={() => navigate("/shop")}
                >
                  View Deals
                </button>
              </div>
            </div>

            <div className="slide-in-right delay-100" style={{ zIndex: 1 }}>
              <div
                className="animate-float"
                style={{
                  position: "relative",
                  width: "450px",
                  height: "450px",
                }}
              >
                <img
                  src="https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1374&auto=format&fit=crop"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    borderRadius: "30px",
                    boxShadow: "0 30px 60px rgba(0,0,0,0.3)",
                  }}
                  alt="Fresh Groceries"
                />
                <div
                  className="animate-pulse-soft"
                  style={{
                    position: "absolute",
                    top: -25,
                    right: -25,
                    background: "white",
                    width: "110px",
                    height: "110px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "50%",
                    color: "#0f172a",
                    boxShadow: "0 15px 35px rgba(0,0,0,0.2)",
                  }}
                >
                  <div
                    style={{
                      fontSize: "1.75rem",
                      fontWeight: 900,
                      color: "#a855f7",
                      lineHeight: "1.1",
                    }}
                  >
                    25%
                  </div>
                  <div style={{ fontSize: "0.85rem", fontWeight: 800 }}>OFF</div>
                </div>
              </div>
            </div>

            {/* Scroll Indicator */}
            <div className="scroll-indicator" onClick={() => window.scrollTo({ top: window.innerHeight * 0.8, behavior: 'smooth' })}>
              <ChevronDown size={32} />
            </div>

            {/* Decor */}
            <div
              style={{
                position: "absolute",
                top: -100,
                left: -100,
                width: "400px",
                height: "400px",
                background: "rgba(168, 85, 247, 0.15)",
                borderRadius: "50%",
                filter: "blur(80px)",
              }}
            />
          </div>
        </section>
        {/* Quick Categories */}
        <section className="fade-in-up delay-400">
          <div className="quick-categories-container">
            <div className="quick-category-card" onClick={() => window.location.href = "/shop"}>
              <div className="quick-category-icon">
                <Apple size={32} />
              </div>
              <span>Fresh Fruits</span>
            </div>
            <div className="quick-category-card" onClick={() => window.location.href = "/shop"}>
              <div className="quick-category-icon">
                <Carrot size={32} />
              </div>
              <span>Vegetables</span>
            </div>
            <div className="quick-category-card" onClick={() => window.location.href = "/shop"}>
              <div className="quick-category-icon">
                <Milk size={32} />
              </div>
              <span>Dairy & Eggs</span>
            </div>
            <div className="quick-category-card" onClick={() => window.location.href = "/shop"}>
              <div className="quick-category-icon">
                <Wheat size={32} />
              </div>
              <span>Bakery & Bread</span>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section style={{ marginBottom: "4rem" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "2rem",
            }}
          >
            <div>
              <h2
                style={{
                  fontSize: "1.75rem",
                  fontWeight: 800,
                  color: "#0f172a",
                }}
              >
                Browse Categories
              </h2>
              <p style={{ color: "#64748b" }}>
                Explore our range of fresh grocery items
              </p>
            </div>
            <button className="view-all" onClick={() => navigate("/shop")}>
              View All <ChevronRight size={18} />
            </button>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "1.5rem",
            }}
          >
            {categories.map((cat) => (
              <div key={cat.id} className="category-card">
                <div
                  style={{
                    width: "60px",
                    height: "60px",
                    background: "#f1f5f9",
                    borderRadius: "20px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#6366f1",
                    marginBottom: "1.25rem",
                  }}
                >
                  <Tag size={28} />
                </div>
                <h3
                  style={{
                    fontSize: "1.1rem",
                    fontWeight: 700,
                    color: "#1e293b",
                    marginBottom: "0.5rem",
                  }}
                >
                  {cat.name}
                </h3>
                <p style={{ fontSize: "0.875rem", color: "#64748b" }}>
                  {products.filter((p) => p.category_name === cat.name).length}{" "}
                  Products
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Featured Products */}
        <section style={{ marginBottom: "4rem" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              marginBottom: "2rem",
            }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                background: "#fef3c7",
                borderRadius: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#f59e0b",
              }}
            >
              <Sparkles size={22} />
            </div>
            <h2
              style={{ fontSize: "1.75rem", fontWeight: 800, color: "#0f172a" }}
            >
              Featured Products
            </h2>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: "2rem",
            }}
          >
            {loading
              ? Array(4)
                .fill(0)
                .map((_, i) => <div key={i} className="skeleton-card" />)
              : products.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
          </div>
        </section>

        {/* Best Sellers */}
        <section>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              marginBottom: "2rem",
            }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                background: "#fee2e2",
                borderRadius: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ef4444",
              }}
            >
              <Flame size={22} />
            </div>
            <h2
              style={{ fontSize: "1.75rem", fontWeight: 800, color: "#0f172a" }}
            >
              Best Selling
            </h2>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: "2rem",
            }}
          >
            {products.slice(4, 7).map((product) => (
              <div key={product.id} className="product-card">
                <div
                  style={{
                    position: "relative",
                    height: "240px",
                    overflow: "hidden",
                    borderRadius: "20px",
                    cursor: "pointer",
                  }}
                  onClick={() => navigate(`/product/${product.id}`)}
                >
                  <img
                    src={product.name === 'Brown Eggs (12pk)' ? brownEggsImg : product.image_url}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                  <div className="best-seller-tag">Popluar</div>
                </div>
                <div style={{ padding: "1.5rem 0 0" }}>
                  <h3
                    style={{
                      fontSize: "1.15rem",
                      fontWeight: 700,
                      color: "#0f172a",
                      marginBottom: "1rem",
                    }}
                  >
                    {product.name}
                  </h3>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "1.4rem",
                        fontWeight: 800,
                        color: "#0f172a",
                      }}
                    >
                      ${product.price}
                    </div>
                    <button
                      onClick={() => addToCart(product)}
                      className="add-btn-simple"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main >

      {/* In-page Styles */}
      < style > {`
                .nav-icon {
                    width: 42px; height: 42px; border-radius: 12px; background: white;
                    display: flex; align-items: center; justify-content: center; cursor: pointer;
                    transition: all 0.2s; border: 1px solid #f1f5f9;
                }
                .nav-icon:hover { background: #f8fafc; border-color: #6366f1; transform: translateY(-2px); }
                .logout-btn { padding: 0.75rem; border-radius: 12px; background: #fee2e2; color: #ef4444; transition: all 0.2s; border: none; cursor: pointer; }
                .logout-btn:hover { background: #fecaca; transform: scale(1.05); }
                .primary-btn { padding: 1rem 2.5rem; border-radius: 18px; background: white; color: #0f172a; font-weight: 800; display: flex; align-items: center; gap: 0.75rem; box-shadow: 0 10px 20px rgba(0,0,0,0.2); border: none; cursor: pointer; }
                .primary-btn:hover { transform: translateY(-3px); box-shadow: 0 15px 30px rgba(0,0,0,0.3); }
                .secondary-btn { padding: 1rem 2.5rem; border-radius: 18px; background: rgba(255,255,255,0.1); color: white; font-weight: 700; border: 1px solid rgba(255,255,255,0.2); backdrop-filter: blur(10px); cursor: pointer; }
                .secondary-btn:hover { background: rgba(255,255,255,0.2); }
                .view-all { display: flex; align-items: center; gap: 0.5rem; color: #6366f1; font-weight: 700; font-size: 0.95rem; background: none; border: none; cursor: pointer; }
                .category-card { background: white; padding: 2rem; border-radius: 28px; transition: all 0.3s; border: 1px solid #f1f5f9; cursor: pointer; }
                .category-card:hover { transform: translateY(-8px); border-color: #6366f1; box-shadow: 0 20px 40px rgba(99,102,241,0.05); }
                .product-card { background: transparent; transition: all 0.3s; }
                .product-card:hover .product-img { transform: scale(1.1); }
                .wishlist-btn { position: absolute; top: 15px; right: 15px; width: 40px; height: 40px; border-radius: 12px; background: white; color: #64748b; display: flex; align-items: center; justify-content: center; box-shadow: 0 10px 20px rgba(0,0,0,0.15); transition: all 0.2s; border: none; cursor: pointer; }
                .wishlist-btn:hover { color: #ef4444; transform: scale(1.1); }
                .add-btn { width: 45px; height: 45px; border-radius: 14px; background: #0f172a; color: white; display: flex; align-items: center; justify-content: center; transition: all 0.2s; border: none; cursor: pointer; }
                .add-btn:hover { background: #6366f1; transform: rotate(90deg); }
                .add-btn-simple { padding: 0.6rem 1.25rem; border-radius: 12px; background: #eff6ff; color: #3b82f6; font-weight: 700; font-size: 0.875rem; border: none; cursor: pointer; }
                .add-btn-simple:hover { background: #3b82f6; color: white; }
                .best-seller-tag { position: absolute; bottom: 15px; left: 15px; background: #ef4444; color: white; padding: 4px 12px; border-radius: 8px; font-size: 0.7rem; font-weight: 800; text-transform: uppercase; }
                .skeleton-card { height: 350px; background: #e2e8f0; border-radius: 20px; animation: pulse 1.5s infinite ease-in-out; }
                @keyframes pulse { 0% { opacity: 0.6; } 50% { opacity: 1; } 100% { opacity: 0.6; } }
            `}</style >
    </div >
  );
};

export default UserHome;
