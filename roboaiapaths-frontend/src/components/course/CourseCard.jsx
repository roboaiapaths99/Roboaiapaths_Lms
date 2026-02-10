import React from 'react';
import { Link } from 'react-router-dom';
import { FaStar, FaUser, FaClock } from 'react-icons/fa';

const CourseCard = ({ course }) => {
    return (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition duration-300 flex flex-col h-full">
            <div className="relative h-48">
                <img
                    src={course.thumbnail_url || 'https://via.placeholder.com/640x360?text=Course+Thumbnail'}
                    alt={course.title}
                    className="w-full h-full object-cover"
                />
                {course.discount_percent > 0 && (
                    <div className="absolute top-2 right-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">
                        {course.discount_percent}% OFF
                    </div>
                )}
            </div>

            <div className="p-5 flex flex-col flex-grow">
                <div className="flex justify-between items-start mb-2">
                    <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full font-semibold">
                        {course.category}
                    </span>
                    <div className="flex items-center text-yellow-500 text-sm">
                        <FaStar className="mr-1" />
                        <span>{course.average_rating}</span>
                        <span className="text-gray-400 ml-1">({course.enrollment_count})</span>
                    </div>
                </div>

                <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-2">
                    <Link to={`/courses/${course.slug}`}>{course.title}</Link>
                </h3>

                <p className="text-gray-600 text-sm mb-4 line-clamp-2 flex-grow">
                    {course.short_description}
                </p>

                <div className="flex items-center text-gray-500 text-xs mb-4 space-x-4">
                    <div className="flex items-center">
                        <FaUser className="mr-1" />
                        {course.instructor?.name || 'Instructor'}
                    </div>
                    <div className="flex items-center">
                        <FaClock className="mr-1" />
                        {course.duration_hours || 0}h
                    </div>
                </div>

                <div className="border-t pt-4 flex justify-between items-center mt-auto">
                    <div className="flex flex-col">
                        <span className="text-2xl font-bold text-gray-900">
                            ₹{course.final_price}
                        </span>
                        {course.discount_percent > 0 && (
                            <span className="text-sm text-gray-400 line-through">
                                ₹{course.price}
                            </span>
                        )}
                    </div>
                    <Link
                        to={`/courses/${course.slug}`}
                        className="text-blue-600 font-semibold hover:text-blue-800"
                    >
                        View Details
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default CourseCard;
