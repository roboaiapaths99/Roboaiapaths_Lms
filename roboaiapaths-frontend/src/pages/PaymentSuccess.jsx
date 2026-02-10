import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FaCheckCircle, FaPlay } from 'react-icons/fa';

const PaymentSuccess = () => {
    const [searchParams] = useSearchParams();
    const courseSlug = searchParams.get('course');

    return (
        <div className="min-h-[70vh] flex items-center justify-center py-12 px-4">
            <div className="bg-white p-8 rounded-2xl shadow-xl max-w-lg w-full text-center">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <FaCheckCircle className="text-green-500 text-4xl" />
                </div>

                <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Successful!</h1>
                <p className="text-gray-600 mb-8">
                    Thank you for your purchase. You now have lifetime access to this course.
                </p>

                <div className="flex flex-col gap-3">
                    {courseSlug ? (
                        <Link
                            to={`/dashboard/courses/${courseSlug}`}
                            className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                        >
                            <FaPlay size={14} /> Start Learning Now
                        </Link>
                    ) : (
                        <Link
                            to="/dashboard"
                            className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3 rounded-xl shadow-md transition-all"
                        >
                            Go to Dashboard
                        </Link>
                    )}

                    <Link
                        to="/courses"
                        className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 rounded-xl transition-all"
                    >
                        Browse More Courses
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default PaymentSuccess;
