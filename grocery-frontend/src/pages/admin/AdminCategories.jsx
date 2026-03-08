import React, { useState, useRef, useEffect } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  Folder,
  Image as ImageIcon,
  Eye,
  Package,
  XCircle,
} from "lucide-react";

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [adminProducts, setAdminProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [catRes, prodRes] = await Promise.all([
        fetch("http://localhost:5000/api/products/categories"),
        fetch("http://localhost:5000/api/products?limit=1000"),
      ]);

      const catData = await catRes.json();
      const prodData = await prodRes.json();

      if (catData.success) setCategories(catData.categories);
      if (prodData.success) setAdminProducts(prodData.products);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const fileInputRef = useRef(null);

  const [isProductsModalOpen, setIsProductsModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    image: "",
  });

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (e.g. limit to 500KB to prevent localStorage quota exceeded)
      if (file.size > 500000) {
        alert("Image is too large. Please choose an image smaller than 500KB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const renderImage = (imgStr) => {
    if (!imgStr) return <Folder size={20} color="var(--text-light)" />;
    // Emoji check
    if (
      imgStr.length <= 2 &&
      !imgStr.startsWith("h") &&
      !imgStr.startsWith("/")
    ) {
      return <span style={{ fontSize: "1.2rem" }}>{imgStr}</span>;
    }
    const src =
      imgStr.startsWith("http") || imgStr.startsWith("data:image")
        ? imgStr
        : imgStr.startsWith("/")
          ? imgStr
          : "/" + imgStr;
    return (
      <img
        src={src}
        alt="category"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          borderRadius: "8px",
        }}
      />
    );
  };

  const handleOpenModal = (category = null) => {
    if (category) {
      setEditingCategory(category);
      setFormData({
        name: category.name,
        description: category.description,
        image: category.image,
      });
    } else {
      setEditingCategory(null);
      setFormData({ name: "", description: "", image: "" });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCategory(null);
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        const res = await fetch(
          `http://localhost:5000/api/products/categories/${editingCategory.id}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData),
          },
        );
        const data = await res.json();
        if (data.success) {
          setCategories(
            categories.map((c) =>
              c.id === editingCategory.id ? data.category : c,
            ),
          );
        }
      } else {
        const res = await fetch(
          "http://localhost:5000/api/products/categories",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData),
          },
        );
        const data = await res.json();
        if (data.success) {
          setCategories([...categories, data.category]);
        }
      }
      handleCloseModal();
    } catch (error) {
      console.error("Error saving category:", error);
      alert("Failed to save category");
    }
  };

  const handleDeleteCategory = async (id) => {
    if (
      window.confirm(
        "Are you sure you want to delete this category? All associated products may be orphan.",
      )
    ) {
      try {
        const res = await fetch(
          `http://localhost:5000/api/products/categories/${id}`,
          {
            method: "DELETE",
          },
        );
        const data = await res.json();
        if (data.success) {
          setCategories(categories.filter((c) => c.id !== id));
        } else {
          alert(data.message || "Failed to delete category");
        }
      } catch (error) {
        console.error("Error deleting category:", error);
        alert("Failed to delete category");
      }
    }
  };

  const handleViewProducts = (category) => {
    setSelectedCategory(category);
    setIsProductsModalOpen(true);
  };

  const filteredCategories = (categories || []).filter((c) => {
    const cName = c?.name || "";
    const cDesc = c?.description || "";
    const search = searchTerm || "";
    return (
      cName.toLowerCase().includes(search.toLowerCase()) ||
      cDesc.toLowerCase().includes(search.toLowerCase())
    );
  });

  const categoryProducts = selectedCategory
    ? adminProducts.filter((p) => p.category_name === selectedCategory.name)
    : [];

  return (
    <div>
      {/* Header section */}
      <div
        style={{
          marginBottom: "2.5rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <h1
            style={{
              fontSize: "1.875rem",
              fontWeight: 700,
              color: "var(--text-dark)",
              marginBottom: "0.5rem",
            }}
          >
            Category Management
          </h1>
          <p style={{ color: "var(--text-light)", fontSize: "1rem" }}>
            Organize your store structure and product groupings.
          </p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            background: "var(--primary)",
            color: "white",
            padding: "0.8rem 1.6rem",
            borderRadius: "12px",
            border: "none",
            fontWeight: 600,
            cursor: "pointer",
            boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
          }}
        >
          <Plus size={20} /> Add New Category
        </button>
      </div>

      {/* Controls section */}
      <div
        style={{
          background: "var(--surface-color)",
          padding: "1rem",
          borderRadius: "12px",
          boxShadow: "var(--shadow)",
          marginBottom: "1.5rem",
          display: "flex",
          gap: "1rem",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            background: "var(--bg-color)",
            padding: "0.5rem 1rem",
            borderRadius: "8px",
            flex: 1,
            border: "1px solid var(--border-color)",
          }}
        >
          <Search
            size={20}
            style={{ color: "var(--text-light)", marginRight: "0.5rem" }}
          />
          <input
            type="text"
            placeholder="Search categories by name or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              border: "none",
              background: "transparent",
              width: "100%",
              outline: "none",
              color: "var(--text-dark)",
            }}
          />
        </div>
      </div>

      {/* Category Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          gap: "1.5rem",
        }}
      >
        {filteredCategories.map((category) => (
          <div
            key={category.id}
            style={{
              background: "var(--surface-color)",
              borderRadius: "12px",
              padding: "1.5rem",
              boxShadow: "var(--shadow)",
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{ display: "flex", alignItems: "center", gap: "1rem" }}
              >
                <div
                  style={{
                    width: "60px",
                    height: "60px",
                    background: "var(--bg-color)",
                    borderRadius: "12px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "2rem",
                    boxShadow: "inset 0 0 0 1px var(--border-color)",
                  }}
                >
                  {renderImage(category.image)}
                </div>
                <div>
                  <h3
                    style={{
                      fontSize: "1.25rem",
                      fontWeight: 600,
                      color: "var(--text-dark)",
                    }}
                  >
                    {category.name}
                  </h3>
                  <p
                    style={{ fontSize: "0.875rem", color: "var(--text-light)" }}
                  >
                    {
                      adminProducts.filter(
                        (p) => p.category_name === category.name,
                      ).length
                    }{" "}
                    {adminProducts.filter(
                      (p) => p.category_name === category.name,
                    ).length === 1
                      ? "Product"
                      : "Products"}
                  </p>
                </div>
              </div>
              <div style={{ display: "flex", gap: "0.25rem" }}>
                <button
                  onClick={() => handleOpenModal(category)}
                  style={iconBtnStyle}
                  title="Edit Category"
                >
                  <Edit2 size={16} color="#3b82f6" />
                </button>
                <button
                  onClick={() => handleDeleteCategory(category.id)}
                  style={iconBtnStyle}
                  title="Delete Category"
                >
                  <Trash2 size={16} color="#ef4444" />
                </button>
              </div>
            </div>
            <p
              style={{
                color: "var(--text-light)",
                fontSize: "0.875rem",
                lineHeight: "1.4",
              }}
            >
              {category.description || "No description provided."}
            </p>
            <button
              onClick={() => handleViewProducts(category)}
              style={{
                width: "100%",
                background: "var(--bg-color)",
                color: "var(--primary)",
                border: "1px solid var(--border-color)",
                borderRadius: "8px",
                padding: "0.75rem",
                fontWeight: 600,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
                marginTop: "auto",
                transition: "all 0.2s",
              }}
            >
              <Eye size={18} /> View Products
            </button>
          </div>
        ))}
      </div>

      {filteredCategories.length === 0 && (
        <div
          style={{
            background: "var(--surface-color)",
            borderRadius: "12px",
            padding: "4rem",
            textAlign: "center",
            color: "var(--text-light)",
            boxShadow: "var(--shadow)",
          }}
        >
          <Folder
            size={48}
            style={{ margin: "0 auto", marginBottom: "1rem", opacity: 0.5 }}
          />
          <p>No categories found matching your search.</p>
        </div>
      )}

      {/* Form Modal for Add/Edit Category */}
      {isModalOpen && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h2 style={{ marginBottom: "1.5rem", color: "var(--text-dark)" }}>
              {editingCategory ? "Edit Category" : "Add New Category"}
            </h2>
            <form
              onSubmit={handleSaveCategory}
              style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.5rem",
                }}
              >
                <label style={labelStyle}>Category Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                  style={inputStyle}
                />
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.5rem",
                }}
              >
                <label style={labelStyle}>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  required
                  style={{
                    ...inputStyle,
                    resize: "vertical",
                    minHeight: "80px",
                  }}
                />
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.5rem",
                }}
              >
                <label style={labelStyle}>
                  Icon/Image (Upload, Emoji, or URL)
                </label>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <input
                    type="text"
                    value={formData.image}
                    onChange={(e) =>
                      setFormData({ ...formData, image: e.target.value })
                    }
                    placeholder="e.g., 🍎, https://..., or click icon"
                    style={{ ...inputStyle, flex: 1 }}
                  />
                  <input
                    type="file"
                    accept="image/*"
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                    style={{ display: "none" }}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current.click()}
                    style={{
                      background: "var(--bg-color)",
                      border: "1px solid var(--border-color)",
                      borderRadius: "8px",
                      padding: "0 1rem",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                    }}
                    title="Upload Image"
                  >
                    <ImageIcon
                      size={20}
                      style={{ color: "var(--text-light)" }}
                    />
                  </button>
                </div>
                {formData.image &&
                  (formData.image.startsWith("data:image") ||
                    formData.image.startsWith("http")) && (
                    <div style={{ marginTop: "0.5rem" }}>
                      <img
                        src={formData.image}
                        alt="Preview"
                        style={{
                          height: "60px",
                          borderRadius: "4px",
                          objectFit: "cover",
                        }}
                      />
                    </div>
                  )}
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "1rem",
                  marginTop: "1.5rem",
                }}
              >
                <button
                  type="button"
                  onClick={handleCloseModal}
                  style={{
                    padding: "0.75rem 1.5rem",
                    border: "1px solid var(--border-color)",
                    background: "transparent",
                    borderRadius: "8px",
                    fontWeight: 600,
                    cursor: "pointer",
                    color: "var(--text-dark)",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: "0.75rem 1.5rem",
                    border: "none",
                    background: "var(--primary)",
                    color: "white",
                    borderRadius: "8px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {editingCategory ? "Update Category" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Products Modal */}
      {isProductsModalOpen && (
        <div style={modalOverlayStyle}>
          <div
            style={{ ...modalContentStyle, maxWidth: "800px", width: "90%" }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "1.5rem",
              }}
            >
              <h2
                style={{
                  color: "var(--text-dark)",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  margin: 0,
                }}
              >
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "8px",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1.5rem",
                    background: "var(--bg-color)",
                    flexShrink: 0,
                  }}
                >
                  {renderImage(selectedCategory?.image)}
                </div>
                <span
                  style={{
                    flex: 1,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  Products in {selectedCategory?.name}
                </span>
              </h2>
              <button
                onClick={() => setIsProductsModalOpen(false)}
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--text-light)",
                  padding: "0.5rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "50%",
                }}
              >
                <XCircle size={28} />
              </button>
            </div>

            {categoryProducts.length > 0 ? (
              <div
                style={{
                  background: "var(--bg-color)",
                  borderRadius: "12px",
                  border: "1px solid var(--border-color)",
                  overflow: "hidden",
                }}
              >
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    textAlign: "left",
                  }}
                >
                  <thead style={{ background: "var(--surface-color)" }}>
                    <tr>
                      <th
                        style={{
                          padding: "1rem",
                          color: "var(--text-light)",
                          fontWeight: 600,
                          borderBottom: "1px solid var(--border-color)",
                        }}
                      >
                        Image
                      </th>
                      <th
                        style={{
                          padding: "1rem",
                          color: "var(--text-light)",
                          fontWeight: 600,
                          borderBottom: "1px solid var(--border-color)",
                        }}
                      >
                        Name
                      </th>
                      <th
                        style={{
                          padding: "1rem",
                          color: "var(--text-light)",
                          fontWeight: 600,
                          borderBottom: "1px solid var(--border-color)",
                        }}
                      >
                        Price
                      </th>
                      <th
                        style={{
                          padding: "1rem",
                          color: "var(--text-light)",
                          fontWeight: 600,
                          borderBottom: "1px solid var(--border-color)",
                        }}
                      >
                        Stock
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {categoryProducts.map((product, idx) => (
                      <tr
                        key={product.id}
                        style={{
                          borderBottom:
                            idx !== categoryProducts.length - 1
                              ? "1px solid var(--border-color)"
                              : "none",
                        }}
                      >
                        <td style={{ padding: "1rem" }}>
                          <div
                            style={{
                              width: "40px",
                              height: "40px",
                              background: "var(--surface-color)",
                              borderRadius: "8px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "1.5rem",
                            }}
                          >
                            {renderImage(product.image_url)}
                          </div>
                        </td>
                        <td
                          style={{
                            padding: "1rem",
                            fontWeight: 500,
                            color: "var(--text-dark)",
                          }}
                        >
                          {product.name}
                        </td>
                        <td
                          style={{ padding: "1rem", color: "var(--text-dark)" }}
                        >
                          ${Number(product.price).toFixed(2)}
                        </td>
                        <td
                          style={{ padding: "1rem", color: "var(--text-dark)" }}
                        >
                          {product.stock}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div
                style={{
                  padding: "3rem",
                  textAlign: "center",
                  color: "var(--text-light)",
                  background: "var(--bg-color)",
                  borderRadius: "12px",
                  border: "1px dashed var(--border-color)",
                }}
              >
                <Package
                  size={48}
                  style={{
                    margin: "0 auto",
                    marginBottom: "1rem",
                    opacity: 0.5,
                  }}
                />
                <p>No products exist in this category yet.</p>
              </div>
            )}

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginTop: "1.5rem",
              }}
            >
              <button
                onClick={() => setIsProductsModalOpen(false)}
                style={{
                  padding: "0.75rem 1.5rem",
                  background: "var(--primary)",
                  color: "white",
                  borderRadius: "8px",
                  border: "none",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const inputStyle = {
  padding: "0.75rem",
  borderRadius: "8px",
  border: "1px solid var(--border-color)",
  fontSize: "1rem",
  outline: "none",
  boxSizing: "border-box",
  width: "100%",
  fontFamily: "inherit",
};
const labelStyle = {
  fontSize: "0.875rem",
  fontWeight: 600,
  color: "var(--text-light)",
};
const iconBtnStyle = {
  border: "none",
  background: "var(--bg-color)",
  padding: "0.5rem",
  borderRadius: "6px",
  cursor: "pointer",
};
const modalOverlayStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0,0,0,0.5)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 1000,
};
const modalContentStyle = {
  background: "var(--surface-color)",
  padding: "2rem",
  borderRadius: "12px",
  width: "100%",
  maxWidth: "500px",
  boxShadow: "var(--shadow)",
  maxHeight: "90vh",
  overflowY: "auto",
};

export default AdminCategories;
