import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { toast } from 'react-toastify';
import { FaLock, FaCreditCard, FaShieldAlt } from 'react-icons/fa';

const Checkout = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { cart, clearCart } = useCart();

    // State
    const [singleCourse, setSingleCourse] = useState(null);
    const [loading, setLoading] = useState(!!slug); // Load only if slug exists
    const [processing, setProcessing] = useState(false);

    // Determine items to checkout
    const checkoutItems = slug ? (singleCourse ? [singleCourse] : []) : cart;

    // Calculate Total
    const totalAmount = checkoutItems.reduce((acc, item) => acc + (item.final_price || item.price || 0), 0);

    useEffect(() => {
        if (slug) {
            fetchCourse();
        } else if (cart.length === 0) {
            toast.info('Your cart is empty');
            navigate('/courses');
        }
    }, [slug, cart.length]);

    const fetchCourse = async () => {
        try {
            const { data } = await api.get(`/courses/${slug}`);
            setSingleCourse(data.data.course);
        } catch (error) {
            toast.error('Course not found');
            navigate('/courses');
        } finally {
            setLoading(false);
        }
    };

    const handlePayment = async () => {
        setProcessing(true);
        try {
            // Simulate Payment Processing Delay
            await new Promise(resolve => setTimeout(resolve, 2000));

            const payload = slug
                ? { courseId: singleCourse._id }
                : { courseIds: cart.map(c => c._id) };

            // Call Dev Enroll
            await api.post('/enrollments/dev-enroll', payload);

            if (!slug) {
                clearCart();
            }

            navigate('/payment/success' + (slug && singleCourse ? `?course=${singleCourse.slug}` : ''));
        } catch (error) {
            toast.error(error.response?.data?.message || 'Payment failed');
            setProcessing(false);
        }
    };

    if (loading) return <div className="p-10 text-center">Loading checkout...</div>;
    if (checkoutItems.length === 0) return null;

    return (
        <div className="max-w-6xl mx-auto py-12 px-4">
            <h1 className="text-3xl font-bold mb-8">Secure Checkout</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left: Billing Details */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                            <FaShieldAlt className="text-green-500" /> Billing Information
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
                            <div>
                                <label className="block text-gray-500 mb-1">Name</label>
                                <div className="p-3 bg-gray-50 rounded-lg">{user.name}</div>
                            </div>
                            <div>
                                <label className="block text-gray-500 mb-1">Email</label>
                                <div className="p-3 bg-gray-50 rounded-lg">{user.email}</div>
                            </div>
                            <div>
                                <label className="block text-gray-500 mb-1">Phone</label>
                                <div className="p-3 bg-gray-50 rounded-lg">{user.phone}</div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                            <FaCreditCard className="text-blue-500" /> Payment Method
                        </h2>
                        <div className="p-4 border-2 border-primary bg-primary/5 rounded-xl flex items-center justify-between cursor-pointer">
                            <div className="flex items-center gap-3">
                                <div className="w-4 h-4 rounded-full border-4 border-primary"></div>
                                <span className="font-medium">PayU / Card / UPI / NetBanking</span>
                            </div>
                            <div className="flex gap-2">
                                <img src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg" alt="Card" className="h-6 opacity-50" />
                                <img src="https://upload.wikimedia.org/wikipedia/commons/4/41/Visa_Logo.png" alt="Visa" className="h-6" />
                            </div>
                        </div>
                        <p className="text-sm text-gray-500 mt-2 ml-1">
                            <FaLock className="inline mr-1" /> Secure ongoing payment (256-bit SSL)
                        </p>
                    </div>
                </div>

                {/* Right: Order Summary */}
                <div className="lg:col-span-1">
                    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 sticky top-24">
                        <h2 className="text-xl font-bold mb-4">Order Summary ({checkoutItems.length} items)</h2>

                        <div className="space-y-4 mb-6 max-h-60 overflow-y-auto">
                            {checkoutItems.map((item) => (
                                <div key={item._id} className="flex gap-3">
                                    <img
                                        src={item.thumbnail_url || 'https://placehold.co/100x100'}
                                        alt={item.title}
                                        className="w-16 h-16 object-cover rounded-md flex-shrink-0"
                                    />
                                    <div>
                                        <h3 className="font-medium text-sm line-clamp-2">{item.title}</h3>
                                        <div className="text-sm font-bold mt-1">
                                            ₹{item.final_price || item.price}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-3 border-t pt-4 text-sm">
                            <div className="flex justify-between text-gray-600">
                                <span>Subtotal</span>
                                <span>₹{totalAmount}</span>
                            </div>
                            <div className="flex justify-between text-xl font-bold border-t pt-3 mt-2">
                                <span>Total</span>
                                <span>₹{totalAmount}</span>
                            </div>
                        </div>

                        <button
                            onClick={handlePayment}
                            disabled={processing}
                            className="w-full mt-6 bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {processing ? (
                                <>
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                    Processing...
                                </>
                            ) : (
                                <>
                                    Complete Payment
                                </>
                            )}
                        </button>

                        <p className="text-xs text-center text-gray-400 mt-4">
                            By confirming, you agree to our Terms of Service.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
