import React, { createContext, useContext, useState, useEffect } from 'react';

const WishlistContext = createContext();

export const useWishlist = () => useContext(WishlistContext);

export const WishlistProvider = ({ children }) => {
    const [wishlistItems, setWishlistItems] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchWishlist = async () => {
        try {
            const userStr = localStorage.getItem('userData');
            if (!userStr) {
                setIsLoading(false);
                return;
            }
            const user = JSON.parse(userStr);
            const token = localStorage.getItem('userToken');

            const response = await fetch(`http://localhost:5000/api/wishlists/user/${user.id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setWishlistItems(data);
            } else {
                console.error("Failed to fetch wishlist", response.statusText);
            }
        } catch (error) {
            console.error("Error fetching wishlist:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchWishlist();
    }, []);

    const toggleWishlist = async (product) => {
        try {
            const userStr = localStorage.getItem('userData');
            if (!userStr) {
                alert("Please log in to add items to your wishlist.");
                return;
            }
            const user = JSON.parse(userStr);
            const token = localStorage.getItem('userToken');

            const response = await fetch('http://localhost:5000/api/wishlists/toggle', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    userId: user.id,
                    productId: product.id
                })
            });

            if (response.ok) {
                const result = await response.json();

                if (result.action === 'added') {
                    setWishlistItems(prev => [...prev, product]); // Optimistically update locally
                } else if (result.action === 'removed') {
                    setWishlistItems(prev => prev.filter(item => item.id !== product.id));
                }
            } else {
                console.error("Error toggling wishlist via API");
            }
        } catch (error) {
            console.error("Failed to toggle wishlist", error);
        }
    };

    const isInWishlist = (productId) => {
        return wishlistItems.some(item => item.id === productId);
    };

    return (
        <WishlistContext.Provider value={{ wishlistItems, toggleWishlist, isInWishlist, fetchWishlist, isLoading }}>
            {children}
        </WishlistContext.Provider>
    );
};
