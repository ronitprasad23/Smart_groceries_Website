import React, { useState, useEffect } from "react";
import {
  Search,
  Filter,
  LayoutGrid,
  List,
  ChevronDown,
  Star,
  ArrowUpDown,
  ShoppingBag,
  X,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";

import brownEggsImg from "../../assets/brown-eggs.jpg";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import ProductCard from "../../components/ProductCard";

const Shop = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("grid");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Filter states
  const [filters, setFilters] = useState({
    category: "",
    minPrice: "",
    maxPrice: "",
    minRating: 0,
    search: "",
    sortBy: "newest",
    page: 1,
    limit: 9,
  });

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 9,
    pages: 1,
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [filters]);

  const fetchCategories = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/products/categories");
      const data = await res.json();
      if (data.success) setCategories(data.categories);
    } catch (err) {
      console.error("Failed to fetch categories");
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) queryParams.append(key, value);
      });

      const res = await fetch(
        `http://localhost:5000/api/products?${queryParams.toString()}`,
      );
      const data = await res.json();
      if (data.success) {
        setProducts(data.products);
        setPagination(data.pagination);
      }
    } catch (err) {
      console.error("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const resetFilters = () => {
    setFilters({
      category: "",
      minPrice: "",
      maxPrice: "",
      minRating: 0,
      search: "",
      sortBy: "newest",
      page: 1,
      limit: 9,
    });
  };

  const toggleMobileFilters = () => setShowMobileFilters(!showMobileFilters);

  return (
    <div className="shop-page">
      {/* Header Section */}
      <div className="shop-header">
        <div className="container">
          <h1>Explore Our Fresh Market</h1>
          <p>Find the best quality organic products for your healthy life.</p>
        </div>
      </div>

      <div className="container py-8">
        <div className="shop-layout">
          {/* Sidebar Filters - Desktop */}
          <aside
            className={`shop-sidebar ${showMobileFilters ? "active" : ""}`}
          >
            <div className="sidebar-header">
              <h3>Filters</h3>
              <button
                className="mobile-only close-btn"
                onClick={toggleMobileFilters}
              >
                <X size={20} />
              </button>
            </div>

            {/* Search */}
            <div className="filter-group">
              <label>Search Products</label>
              <div className="search-input">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange("search", e.target.value)}
                />
              </div>
            </div>

            {/* Categories */}
            <div className="filter-group">
              <label>Categories</label>
              <div className="options-list">
                <button
                  className={`option-btn ${filters.category === "" ? "active" : ""}`}
                  onClick={() => handleFilterChange("category", "")}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    className={`option-btn ${filters.category === cat.name ? "active" : ""}`}
                    onClick={() => handleFilterChange("category", cat.name)}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="filter-group">
              <label>Price Range</label>
              <div className="price-inputs">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.minPrice}
                  onChange={(e) =>
                    handleFilterChange("minPrice", e.target.value)
                  }
                />
                <span>-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.maxPrice}
                  onChange={(e) =>
                    handleFilterChange("maxPrice", e.target.value)
                  }
                />
              </div>
            </div>

            {/* Rating */}
            <div className="filter-group">
              <label>Minimum Rating</label>
              <div className="rating-selector">
                {[4, 3, 2, 1].map((star) => (
                  <button
                    key={star}
                    className={`rating-btn ${filters.minRating === star ? "active" : ""}`}
                    onClick={() => handleFilterChange("minRating", star)}
                  >
                    <div className="stars">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={14}
                          fill={i < star ? "#FFD700" : "transparent"}
                          color={i < star ? "#FFD700" : "#cbd5e1"}
                        />
                      ))}
                    </div>
                    <span>& Up</span>
                  </button>
                ))}
              </div>
            </div>

            <button className="clear-filters-btn" onClick={resetFilters}>
              Reset All Filters
            </button>
          </aside>

          {/* Main Content */}
          <main className="shop-main">
            {/* Top Controls */}
            <div className="shop-controls">
              <div className="results-info">
                Showing <span>{products.length}</span> of{" "}
                <span>{pagination.total}</span> products
                <button
                  className="mobile-only filter-toggle"
                  onClick={toggleMobileFilters}
                >
                  <Filter size={18} />
                  Filters
                </button>
              </div>

              <div className="control-actions">
                <div className="sort-wrapper">
                  <ArrowUpDown size={18} />
                  <select
                    value={filters.sortBy}
                    onChange={(e) =>
                      handleFilterChange("sortBy", e.target.value)
                    }
                  >
                    <option value="newest">Newest First</option>
                    <option value="price_low">Price: Low to High</option>
                    <option value="price_high">Price: High to Low</option>
                    <option value="popularity">Popularity</option>
                  </select>
                </div>

                <div className="view-modes">
                  <button
                    className={viewMode === "grid" ? "active" : ""}
                    onClick={() => setViewMode("grid")}
                  >
                    <LayoutGrid size={20} />
                  </button>
                  <button
                    className={viewMode === "list" ? "active" : ""}
                    onClick={() => setViewMode("list")}
                  >
                    <List size={20} />
                  </button>
                </div>
              </div>
            </div>

            {/* Product Grid */}
            {loading ? (
              <div className="loading-state">
                <Loader2 size={48} className="animate-spin" />
                <p>Loading products...</p>
              </div>
            ) : products.length > 0 ? (
              <>
                <div className={`product-display ${viewMode}`}>
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {pagination.pages > 1 && (
                  <div className="pagination">
                    <button
                      disabled={filters.page === 1}
                      onClick={() =>
                        handleFilterChange("page", filters.page - 1)
                      }
                    >
                      <ChevronLeft size={20} />
                    </button>
                    {[...Array(pagination.pages)].map((_, i) => (
                      <button
                        key={i + 1}
                        className={filters.page === i + 1 ? "active" : ""}
                        onClick={() => handleFilterChange("page", i + 1)}
                      >
                        {i + 1}
                      </button>
                    ))}
                    <button
                      disabled={filters.page === pagination.pages}
                      onClick={() =>
                        handleFilterChange("page", filters.page + 1)
                      }
                    >
                      <ChevronRight size={20} />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="empty-state">
                <ShoppingBag size={64} />
                <h3>No products found</h3>
                <p>Try adjusting your filters or search terms.</p>
                <button onClick={resetFilters}>Clear All Filters</button>
              </div>
            )}
          </main>
        </div>
      </div>

      <style>{`
                .shop-page {
                    background: #f8fafc;
                    min-height: 100vh;
                    font-family: 'Poppins', sans-serif;
                }

                .container {
                    max-width: 1280px;
                    margin: 0 auto;
                    padding: 0 1.5rem;
                }

                .py-8 { padding-top: 2rem; padding-bottom: 2rem; }

                .shop-header {
                    background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
                    color: white;
                    padding: 4rem 0;
                    text-align: center;
                }

                .shop-header h1 {
                    font-size: 2.5rem;
                    font-weight: 700;
                    margin-bottom: 1rem;
                }

                .shop-header p {
                    font-size: 1.1rem;
                    opacity: 0.9;
                }

                .shop-layout {
                    display: grid;
                    grid-template-columns: 280px 1fr;
                    gap: 2rem;
                }

                /* Sidebar Styles */
                .shop-sidebar {
                    background: white;
                    padding: 1.5rem;
                    border-radius: 1rem;
                    box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
                    height: fit-content;
                    position: sticky;
                    top: 2rem;
                }

                .sidebar-header h3 {
                    font-size: 1.25rem;
                    font-weight: 600;
                    margin-bottom: 1.5rem;
                    color: #1e293b;
                }

                .filter-group {
                    margin-bottom: 2rem;
                }

                .filter-group label {
                    display: block;
                    font-weight: 600;
                    color: #475569;
                    margin-bottom: 0.75rem;
                    font-size: 0.9rem;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                }

                .search-input {
                    position: relative;
                }

                .search-input svg {
                    position: absolute;
                    left: 12px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: #94a3b8;
                }

                .search-input input {
                    width: 100%;
                    padding: 0.75rem 0.75rem 0.75rem 2.5rem;
                    border: 1px solid #e2e8f0;
                    border-radius: 0.5rem;
                    outline: none;
                    transition: all 0.2s;
                }

                .search-input input:focus {
                    border-color: #6366f1;
                    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
                }

                .options-list {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                }

                .option-btn {
                    text-align: left;
                    padding: 0.625rem 0.75rem;
                    border-radius: 0.5rem;
                    color: #475569;
                    font-size: 0.95rem;
                    transition: all 0.2s;
                    background: transparent;
                    border: none;
                    cursor: pointer;
                }

                .option-btn:hover {
                    background: #f1f5f9;
                    color: #1e293b;
                }

                .option-btn.active {
                    background: #6366f1;
                    color: white;
                    font-weight: 500;
                }

                .price-inputs {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                }

                .price-inputs input {
                    width: 100%;
                    padding: 0.625rem;
                    border: 1px solid #e2e8f0;
                    border-radius: 0.5rem;
                    outline: none;
                }

                .rating-selector {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                }

                .rating-btn {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    padding: 0.5rem;
                    border-radius: 0.5rem;
                    transition: all 0.2s;
                    border: 1px solid transparent;
                    background: transparent;
                    cursor: pointer;
                }

                .rating-btn:hover { background: #f8fafc; }
                .rating-btn.active { border-color: #6366f1; background: #f5f3ff; }

                .rating-btn span { font-size: 0.85rem; color: #64748b; }

                .clear-filters-btn {
                    width: 100%;
                    padding: 0.75rem;
                    background: #f1f5f9;
                    color: #475569;
                    border-radius: 0.5rem;
                    font-weight: 500;
                    margin-top: 1rem;
                    border: none;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .clear-filters-btn:hover { background: #e2e8f0; color: #1e293b; }

                /* Main Content Styles */
                .shop-controls {
                    background: white;
                    padding: 1rem 1.5rem;
                    border-radius: 1rem;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 2rem;
                    box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1);
                }

                .results-info {
                    font-size: 0.95rem;
                    color: #64748b;
                }

                .results-info span {
                    color: #1e293b;
                    font-weight: 600;
                }

                .control-actions {
                    display: flex;
                    gap: 1.5rem;
                    align-items: center;
                }

                .sort-wrapper {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    background: #f8fafc;
                    padding: 0.5rem 0.75rem;
                    border-radius: 0.5rem;
                    border: 1px solid #e2e8f0;
                }

                .sort-wrapper select {
                    background: transparent;
                    border: none;
                    outline: none;
                    color: #1e293b;
                    font-weight: 500;
                    font-size: 0.9rem;
                    cursor: pointer;
                }

                .view-modes {
                    display: flex;
                    background: #f1f5f9;
                    padding: 0.25rem;
                    border-radius: 0.5rem;
                }

                .view-modes button {
                    padding: 0.5rem;
                    border-radius: 0.375rem;
                    border: none;
                    background: transparent;
                    color: #64748b;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .view-modes button.active {
                    background: white;
                    color: #6366f1;
                    box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1);
                }

                /* Product Grid */
                .product-display.grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
                    gap: 1.5rem;
                }

                /* Loading & Empty States */
                .loading-state, .empty-state {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 4rem 2rem;
                    background: white;
                    border-radius: 1rem;
                    text-align: center;
                }

                .loading-state p { margin-top: 1rem; color: #64748b; }

                .empty-state svg { color: #cbd5e1; margin-bottom: 1.5rem; }
                .empty-state h3 { font-size: 1.5rem; color: #1e293b; margin-bottom: 0.5rem; }
                .empty-state p { color: #64748b; margin-bottom: 1.5rem; }
                .empty-state button {
                    padding: 0.75rem 1.5rem;
                    background: #6366f1;
                    color: white;
                    border-radius: 0.5rem;
                    border: none;
                    font-weight: 600;
                    cursor: pointer;
                }

                /* Pagination */
                .pagination {
                    display: flex;
                    justify-content: center;
                    gap: 0.5rem;
                    margin-top: 3rem;
                }

                .pagination button {
                    width: 40px;
                    height: 40px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 0.5rem;
                    border: 1px solid #e2e8f0;
                    background: white;
                    color: #475569;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .pagination button:hover:not(:disabled) {
                    border-color: #6366f1;
                    color: #6366f1;
                }

                .pagination button.active {
                    background: #6366f1;
                    color: white;
                    border-color: #6366f1;
                }

                .pagination button:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                .mobile-only { display: none; }

                @media (max-width: 1024px) {
                    .shop-layout { grid-template-columns: 1fr; }
                    .shop-sidebar {
                        position: fixed;
                        top: 0;
                        left: -300px;
                        bottom: 0;
                        width: 280px;
                        z-index: 1000;
                        transition: left 0.3s ease;
                        height: 100vh;
                        border-radius: 0;
                        overflow-y: auto;
                    }
                    .shop-sidebar.active { left: 0; }
                    .mobile-only { display: flex; }
                    .filter-toggle {
                        display: flex;
                        align-items: center;
                        gap: 0.5rem;
                        background: #f1f5f9;
                        padding: 0.5rem 0.75rem;
                        border-radius: 0.5rem;
                        border: none;
                        font-weight: 600;
                        color: #475569;
                    }
                }
            `}</style>
    </div>
  );
};

export default Shop;
