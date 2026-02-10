import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import Loader from '../common/Loader';
import { FaPlay } from 'react-icons/fa';

const MyEnrollments = () => {
    const [enrollments, setEnrollments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchEnrollments = async () => {
            try {
                const { data } = await api.get('/enrollments/my-enrollments');
                if (data.status === 'success') {
                    setEnrollments(data.data.enrollments);
                }
            } catch (error) {
                console.error('Failed to fetch enrollments', error);
            } finally {
                setLoading(false);
            }
        };

        fetchEnrollments();
    }, []);

    if (loading) return <Loader />;

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6">My Learning</h2>

            {enrollments.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {enrollments.map(({ course_id: course, progress_percent }) => (
                        <div key={course._id} className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col">
                            <img src={course.thumbnail_url} alt={course.title} className="h-40 w-full object-cover" />
                            <div className="p-4 flex flex-col flex-grow">
                                <h3 className="font-bold text-lg mb-2 line-clamp-2">{course.title}</h3>
                                <p className="text-sm text-gray-500 mb-4">Instructor: {course.instructor?.name}</p>

                                <div className="mt-auto">
                                    <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2">
                                        <div
                                            className="bg-blue-600 h-2.5 rounded-full"
                                            style={{ width: `${progress_percent}%` }}
                                        ></div>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-600">{progress_percent}% Complete</span>
                                        <Link
                                            to={`/dashboard/courses/${course.slug}`}
                                            className="bg-primary text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700 transition"
                                        >
                                            <FaPlay className="mr-2" /> Continue
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 bg-gray-50 rounded-xl">
                    <h3 className="text-xl font-semibold mb-2">You haven't enrolled in any courses yet.</h3>
                    <p className="text-gray-500 mb-4">Start your learning journey today!</p>
                    <Link to="/courses" className="text-primary font-bold hover:underline">
                        Browse Courses
                    </Link>
                </div>
            )}
        </div>
    );
};

export default MyEnrollments;
