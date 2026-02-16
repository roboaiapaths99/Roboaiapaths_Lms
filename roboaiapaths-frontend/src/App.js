import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Home from './pages/Home';
import CourseCatalog from './pages/CourseCatalog';
import Login from './pages/Login';
import Register from './pages/Register';
import CourseDetail from './pages/CourseDetail';
import Dashboard from './pages/Dashboard';
import CoursePlayer from './pages/CoursePlayer';
import Checkout from './pages/Checkout';
import PaymentSuccess from './pages/PaymentSuccess';
import Cart from './pages/Cart';
import { CartProvider, useCart } from './context/CartContext';
import { FaShoppingCart } from 'react-icons/fa';
import Legal from './pages/Legal';
import ActivationCodeManager from './pages/admin/ActivationCodeManager';
import AdminDashboard from './pages/admin/AdminDashboard';

// 404
const NotFound = () => (
  <div className="p-20 text-center">
    <h1 className="text-6xl font-bold text-gray-300 mb-4">404</h1>
    <p className="text-xl text-gray-500 mb-6">Page not found</p>
    <Link to="/" className="text-primary hover:underline">Go Home</Link>
  </div>
);

// Protected Route
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex justify-center items-center min-h-[60vh]"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;
  if (!user) return <Navigate to="/login" />;
  return children;
};

// Layout with Nav
const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const { cart } = useCart();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2">
            <img src="/logo.png" alt="Logo" className="h-10" />
          </Link>
          <nav className="flex items-center gap-6">
            <Link to="/courses" className="text-gray-600 hover:text-primary font-medium">Courses</Link>

            <Link to="/cart" className="relative text-gray-600 hover:text-primary transition-colors">
              <FaShoppingCart size={20} />
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {cart.length}
                </span>
              )}
            </Link>

            {user ? (
              <>
                {user.role === 'admin' && (
                  <Link to="/admin" className="text-primary font-bold hover:underline">Admin</Link>
                )}
                <Link to="/dashboard" className="text-gray-600 hover:text-primary font-medium">My Learning</Link>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-500">Hi, {user.name}</span>
                  <button
                    onClick={logout}
                    className="text-sm text-red-500 hover:underline"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <Link to="/login" className="bg-primary text-white px-5 py-2 rounded-xl font-medium hover:bg-primary/90 transition-colors">
                Login
              </Link>
            )}
          </nav>
        </div>
      </header>
      <main className="flex-grow container mx-auto px-4">
        {children}
      </main>
      <footer className="bg-gray-900 text-gray-400 py-6 text-center mt-auto text-sm">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center">
          <div>© 2026 RoboAIPaths. All rights reserved.</div>
          <div className="flex gap-4 mt-2 md:mt-0">
            <Link to="/terms" className="hover:text-white">Terms</Link>
            <Link to="/privacy" className="hover:text-white">Privacy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/courses" element={<CourseCatalog />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/courses/:slug" element={<CourseDetail />} />

              <Route path="/terms" element={<Legal />} />
              <Route path="/privacy" element={<Legal />} />
              <Route path="/legal/:type" element={<Legal />} />

              {/* Protected Student Routes */}
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/dashboard/courses/:slug" element={<ProtectedRoute><CoursePlayer /></ProtectedRoute>} />

              {/* Purchase Flow */}
              <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
              <Route path="/checkout/:slug" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
              <Route path="/payment/success" element={<ProtectedRoute><PaymentSuccess /></ProtectedRoute>} />

              {/* Admin Routes */}
              <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
              <Route path="/admin/codes" element={<ProtectedRoute><ActivationCodeManager /></ProtectedRoute>} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </Layout>
          <ToastContainer position="top-right" autoClose={3000} theme="colored" />
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
