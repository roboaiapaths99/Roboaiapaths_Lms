import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { FaTrash, FaShoppingCart, FaArrowRight } from 'react-icons/fa';

const Cart = () => {
    const { cart, removeFromCart, cartTotal } = useCart();
    const navigate = useNavigate();

    if (cart.length === 0) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                    <FaShoppingCart className="text-gray-400 text-4xl" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h1>
                <p className="text-gray-500 mb-8">Looks like you haven't added any courses yet.</p>
                <Link
                    to="/courses"
                    className="bg-primary text-white px-8 py-3 rounded-xl font-medium hover:bg-primary/90 transition-colors"
                >
                    Browse Courses
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto py-12 px-4">
            <h1 className="text-3xl font-bold mb-8">Shopping Cart ({cart.length})</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Cart Items */}
                <div className="lg:col-span-2 space-y-4">
                    {cart.map(item => (
                        <div key={item._id} className="bg-white p-4 rounded-xl border border-gray-200 flex gap-4 items-center shadow-sm">
                            <img
                                src={item.thumbnail_url || 'https://placehold.co/100x100'}
                                alt={item.title}
                                className="w-24 h-24 object-cover rounded-lg"
                            />
                            <div className="flex-1">
                                <h3 className="font-bold text-gray-900 text-lg mb-1">{item.title}</h3>
                                <p className="text-sm text-gray-500 mb-2">{item.level} • {item.instructor?.name || 'Instructor'}</p>
                                <div className="font-bold text-primary">₹{item.final_price || item.price}</div>
                            </div>
                            <button
                                onClick={() => removeFromCart(item._id)}
                                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                                title="Remove"
                            >
                                <FaTrash />
                            </button>
                        </div>
                    ))}
                </div>

                {/* Summary */}
                <div className="lg:col-span-1">
                    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 sticky top-24">
                        <h2 className="text-xl font-bold mb-4">Cart Summary</h2>
                        <div className="space-y-3 mb-6">
                            <div className="flex justify-between text-gray-600">
                                <span>Subtotal</span>
                                <span>₹{cartTotal}</span>
                            </div>
                            <div className="flex justify-between text-xl font-bold border-t pt-3 mt-2">
                                <span>Total</span>
                                <span>₹{cartTotal}</span>
                            </div>
                        </div>
                        <button
                            onClick={() => navigate('/checkout')}
                            className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3 px-6 rounded-xl transition-colors flex items-center justify-center gap-2"
                        >
                            Proceed to Checkout <FaArrowRight />
                        </button>
                        <p className="text-xs text-center text-gray-400 mt-4">
                            30-Day Money-Back Guarantee
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;
