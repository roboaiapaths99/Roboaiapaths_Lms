import React from 'react';

const Input = React.forwardRef(({
    label,
    type = 'text',
    name,
    error,
    className = '',
    ...props
}, ref) => {
    return (
        <div className={`mb-4 ${className}`}>
            {label && (
                <label htmlFor={name} className="block text-gray-700 font-medium mb-1">
                    {label}
                </label>
            )}
            <input
                ref={ref}
                type={type}
                id={name}
                name={name}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition duration-200 ${error
                        ? 'border-red-500 focus:ring-red-200'
                        : 'border-gray-300 focus:ring-blue-500'
                    }`}
                {...props}
            />
            {error && (
                <p className="text-red-500 text-sm mt-1">{error.message}</p>
            )}
        </div>
    );
});

export default Input;
