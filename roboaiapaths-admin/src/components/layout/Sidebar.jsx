import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    FaHome,
    FaBook,
    FaUsers,
    FaShoppingCart,
    FaChartLine,
    FaCog,
    FaSignOutAlt,
    FaBars,
    FaTimes,
    FaTicketAlt
} from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';

const Sidebar = ({ isOpen, setIsOpen }) => {
    const { admin, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const menuItems = [
        { path: '/', icon: FaHome, label: 'Dashboard' },
        { path: '/courses', icon: FaBook, label: 'Courses' },
        { path: '/users', icon: FaUsers, label: 'Users' },
        { path: '/enrollments', icon: FaShoppingCart, label: 'Enrollments' },
        { path: '/codes', icon: FaTicketAlt, label: 'Activation Codes' },
        { path: '/analytics', icon: FaChartLine, label: 'Analytics' },
    ];

    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`fixed top-0 left-0 h-full bg-gray-900 w-64 z-30 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                {/* Logo */}
                <div className="flex items-center justify-between p-6 border-b border-gray-800">
                    <img src="/logo.png" alt="RoboAIPaths" className="h-8" />
                    <span className="text-xs bg-primary px-2 py-1 rounded text-white">Admin</span>
                    <button
                        className="lg:hidden text-gray-400 hover:text-white"
                        onClick={() => setIsOpen(false)}
                    >
                        <FaTimes />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="p-4 space-y-2">
                    {menuItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `sidebar-link ${isActive ? 'active' : ''}`
                            }
                            onClick={() => setIsOpen(false)}
                        >
                            <item.icon size={18} />
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                {/* Admin Info & Logout */}
                <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-800">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-bold">
                            {admin?.name?.[0]?.toUpperCase() || 'A'}
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-white font-medium truncate">{admin?.name || 'Admin'}</p>
                            <p className="text-gray-400 text-sm truncate">{admin?.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2 text-red-400 hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                        <FaSignOutAlt />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
