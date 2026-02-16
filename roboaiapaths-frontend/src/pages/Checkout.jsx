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
    const [loading, setLoading] = useState(!!slug);
    const [processing, setProcessing] = useState(false);
    const [activationCode, setActivationCode] = useState('');
    const [isCodeValid, setIsCodeValid] = useState(false);
    const [codeData, setCodeData] = useState(null);

    // Determine items to checkout
    const checkoutItems = slug ? (singleCourse ? [singleCourse] : []) : cart;

    // Calculate Total
    const originalTotal = checkoutItems.reduce((acc, item) => acc + (item.final_price || item.price || 0), 0);
    const totalAmount = isCodeValid ? 0 : originalTotal;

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

    const handleApplyCode = async () => {
        if (!activationCode) return toast.info('Please enter a code');
        if (checkoutItems.length !== 1) return toast.warning('Activation codes can only be applied to single course enrollments');

        setProcessing(true);
        try {
            const { data } = await api.post('/codes/validate', {
                code: activationCode,
                courseId: checkoutItems[0]._id
            });

            setIsCodeValid(true);
            setCodeData(data.data.codeData);
            toast.success('Activation code applied! Price: ₹0');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Invalid code');
        } finally {
            setProcessing(false);
        }
    };

    const handlePayment = async () => {
        setProcessing(true);
        try {
            if (isCodeValid) {
                // Enrollment via code
                await api.post('/codes/redeem', {
                    code: activationCode,
                    courseId: checkoutItems[0]._id
                });
            } else {
                // Real Payment flow (PayU)
                // In a real app, this would redirect to PayU. 
                // For now, keeping the dev bypass logic or initiating PayU.
                const { data } = await api.post('/payments/initiate-payment', {
                    courseId: checkoutItems[0]._id
                });

                // Redirect to PayU success path for demo if PayU is not fully set up
                // await new Promise(resolve => setTimeout(resolve, 2000));
                // await api.post('/enrollments/dev-enroll', { courseId: singleCourse._id });

                toast.success('Redirecting to Payment Gateway...');
                // window.location.href = data.paymentUrl; // Real PayU redirect
                // Mocking success for demo:
                navigate('/payment/success' + (slug && singleCourse ? `?course=${singleCourse.slug}` : ''));
                return;
            }

            if (!slug) clearCart();
            navigate('/payment/success' + (slug && singleCourse ? `?course=${singleCourse.slug}` : ''));
        } catch (error) {
            toast.error(error.response?.data?.message || 'Transaction failed');
            setProcessing(false);
        }
    };

    if (loading) return <div className="p-10 text-center">Loading checkout...</div>;
    if (checkoutItems.length === 0) return null;

    return (
        <div className="max-w-6xl mx-auto py-12 px-4 text-gray-900">
            <h1 className="text-3xl font-bold mb-8">Secure Checkout</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left: Billing & Promotion */}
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
                                <label className="block text-gray-500 mb-1">User Type</label>
                                <div className="p-3 bg-gray-50 rounded-lg capitalize font-bold text-primary">{user.user_type || 'Individual'}</div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                            <span className="text-2xl">🎁</span> Have an Activation Code?
                        </h2>
                        <div className="flex gap-3">
                            <input
                                type="text"
                                value={activationCode}
                                onChange={(e) => setActivationCode(e.target.value.toUpperCase())}
                                placeholder="Enter code (e.g. ROBO-ARDU-A7B3C9)"
                                disabled={isCodeValid}
                                className="flex-1 p-3 border rounded-lg focus:ring-2 focus:ring-primary outline-none uppercase font-mono"
                            />
                            {!isCodeValid ? (
                                <button
                                    onClick={handleApplyCode}
                                    disabled={processing || !activationCode}
                                    className="bg-primary text-white px-6 py-3 rounded-lg font-bold hover:bg-primary/90 transition-colors disabled:opacity-50"
                                >
                                    Apply Code
                                </button>
                            ) : (
                                <button
                                    onClick={() => { setIsCodeValid(false); setActivationCode(''); }}
                                    className="text-red-500 font-bold px-4"
                                >
                                    Remove
                                </button>
                            )}
                        </div>
                        {isCodeValid && (
                            <div className="mt-3 p-3 bg-green-50 text-green-700 rounded-lg flex items-center gap-2">
                                <span>✅ Code Applied! Kit Type: <strong>{codeData?.kit_type}</strong></span>
                            </div>
                        )}
                    </div>

                    {!isCodeValid && (
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                                <FaCreditCard className="text-blue-500" /> Payment Method
                            </h2>
                            <div className="p-4 border-2 border-primary bg-primary/5 rounded-xl flex items-center justify-between cursor-pointer">
                                <div className="flex items-center gap-3">
                                    <div className="w-4 h-4 rounded-full border-4 border-primary"></div>
                                    <span className="font-medium">PayU / UPI / NetBanking</span>
                                </div>
                                <div className="flex gap-2">
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/4/41/Visa_Logo.png" alt="Visa" className="h-4" />
                                </div>
                            </div>
                            <p className="text-sm text-gray-500 mt-2 ml-1">
                                <FaLock className="inline mr-2" /> Secure 256-bit SSL Payment
                            </p>
                        </div>
                    )}
                </div>

                {/* Right: Order Summary */}
                <div className="lg:col-span-1">
                    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 sticky top-24">
                        <h2 className="text-xl font-bold mb-4">Order Summary</h2>

                        <div className="space-y-4 mb-6">
                            {checkoutItems.map((item) => (
                                <div key={item._id} className="flex gap-3">
                                    <img
                                        src={item.thumbnail_url || 'https://placehold.co/100x100'}
                                        alt={item.title}
                                        className="w-16 h-16 object-cover rounded-md flex-shrink-0"
                                    />
                                    <div>
                                        <h3 className="font-medium text-sm line-clamp-2">{item.title}</h3>
                                        <div className={`text-sm font-bold mt-1 ${isCodeValid ? 'line-through text-gray-400' : ''}`}>
                                            ₹{item.final_price || item.price}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-3 border-t pt-4 text-sm">
                            <div className="flex justify-between text-gray-600">
                                <span>Subtotal</span>
                                <span>₹{originalTotal}</span>
                            </div>
                            {isCodeValid && (
                                <div className="flex justify-between text-green-600">
                                    <span>Code Discount</span>
                                    <span>-₹{originalTotal}</span>
                                </div>
                            )}
                            <div className="flex justify-between text-xl font-bold border-t pt-3 mt-2">
                                <span>Total</span>
                                <span className={isCodeValid ? 'text-green-600' : ''}>₹{totalAmount}</span>
                            </div>
                        </div>

                        <button
                            onClick={handlePayment}
                            disabled={processing}
                            className={`w-full mt-6 text-white font-bold py-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-70 ${isCodeValid ? 'bg-green-600 hover:bg-green-700' : 'bg-primary hover:bg-primary/90'}`}
                        >
                            {processing ? (
                                <>
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                    Processing...
                                </>
                            ) : (
                                isCodeValid ? 'Complete Enrollment' : 'Proceed to Payment'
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
