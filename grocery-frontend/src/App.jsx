import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AdminLogin from './pages/admin/AdminLogin';
import AdminSignup from './pages/admin/AdminSignup';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminCategories from './pages/admin/AdminCategories';
import AdminOrders from './pages/admin/AdminOrders';
import AdminUsers from './pages/admin/AdminUsers';
import AdminReviews from './pages/admin/AdminReviews';
import UserLogin from './pages/user/UserLogin';
import UserSignup from './pages/user/UserSignup';
import UserHome from './pages/user/UserHome';
import Shop from './pages/user/Shop';
import ProductDetails from './pages/user/ProductDetails';
import Cart from './pages/user/Cart';
import Checkout from './pages/user/Checkout';
import OrderSuccess from './pages/user/OrderSuccess';
import UserProfile from './pages/user/UserProfile';
import MyOrders from './pages/user/MyOrders';
import MyReviews from './pages/user/MyReviews';
import MyWishlist from './pages/user/MyWishlist';
import ProtectedRoute from './components/ProtectedRoute';
import UserProtectedRoute from './components/UserProtectedRoute';
import AdminLayout from './components/AdminLayout';
import { Outlet } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';

const AdminLayoutWrapper = () => (
    <AdminLayout>
        <Outlet />
    </AdminLayout>
);

function App() {
    return (
        <WishlistProvider>
            <CartProvider>
                <Router>
                    <Routes>
                        <Route path="/" element={<Navigate to="/dashboard" replace />} />
                        <Route path="/login" element={<AdminLogin />} />
                        <Route path="/signup" element={<AdminSignup />} />

                        {/* User Routes */}
                        <Route path="/user-login" element={<UserLogin />} />
                        <Route path="/user-signup" element={<UserSignup />} />

                        {/* Protected User Routes */}
                        <Route element={<UserProtectedRoute />}>
                            <Route path="/home" element={<UserHome />} />
                            <Route path="/shop" element={<Shop />} />
                            <Route path="/product/:id" element={<ProductDetails />} />
                            <Route path="/cart" element={<Cart />} />
                            <Route path="/checkout" element={<Checkout />} />
                            <Route path="/order-success/:orderId" element={<OrderSuccess />} />
                            <Route path="/profile" element={<UserProfile />} />
                            <Route path="/my-orders" element={<MyOrders />} />
                            <Route path="/my-reviews" element={<MyReviews />} />
                            <Route path="/wishlist" element={<MyWishlist />} />
                        </Route>

                        {/* Protected Admin Routes */}
                        <Route element={<ProtectedRoute />}>
                            <Route element={<AdminLayoutWrapper />}>
                                <Route path="/dashboard" element={<AdminDashboard />} />
                                <Route path="/products" element={<AdminProducts />} />
                                <Route path="/categories" element={<AdminCategories />} />
                                <Route path="/orders" element={<AdminOrders />} />
                                <Route path="/users" element={<AdminUsers />} />
                                <Route path="/reviews" element={<AdminReviews />} />
                            </Route>
                        </Route>
                    </Routes>
                </Router>
            </CartProvider>
        </WishlistProvider>
    );
}

export default App;
