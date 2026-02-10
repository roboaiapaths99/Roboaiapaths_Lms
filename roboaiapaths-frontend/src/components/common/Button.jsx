import React from 'react';
import { ImSpinner2 } from 'react-icons/im';

const Button = ({
    children,
    onClick,
    type = 'button',
    variant = 'primary',
    className = '',
    disabled = false,
    loading = false
}) => {
    const baseStyles = 'px-6 py-2 font-semibold rounded-lg shadow-md transition duration-300 flex items-center justify-center';

    const variants = {
        primary: 'bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300',
        secondary: 'bg-gray-600 text-white hover:bg-gray-700 disabled:bg-gray-300',
        outline: 'border-2 border-blue-600 text-blue-600 hover:bg-blue-50 disabled:border-blue-300 disabled:text-blue-300',
        danger: 'bg-red-600 text-white hover:bg-red-700 disabled:bg-red-300'
    };

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled || loading}
            className={`${baseStyles} ${variants[variant]} ${className}`}
        >
            {loading && <ImSpinner2 className="animate-spin mr-2" />}
            {children}
        </button>
    );
};

export default Button;
