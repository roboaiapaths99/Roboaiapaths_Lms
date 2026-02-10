import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FaClock, FaUsers, FaStar, FaCheck, FaPlay, FaLock, FaFilePdf, FaVideo, FaShoppingCart } from 'react-icons/fa';
import { useCart } from '../context/CartContext';

const CourseDetail = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { addToCart } = useCart();
    const [course, setCourse] = useState(null);
    const [sections, setSections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [enrolled, setEnrolled] = useState(false);
    const [enrolling, setEnrolling] = useState(false);

    useEffect(() => {
        fetchCourse();
    }, [slug]);

    const fetchCourse = async () => {
        try {
            const { data } = await api.get(`/courses/${slug}`);
            setCourse(data.data.course);
            setSections(data.data.sections || []);

            // Check enrollment if logged in
            if (user) {
                try {
                    const enrollCheck = await api.get(`/enrollments/check/${data.data.course._id}`);
                    setEnrolled(enrollCheck.data.data.enrolled);
                } catch (e) {
                    // Not enrolled
                }
            }
        } catch (err) {
            toast.error('Course not found');
            navigate('/courses');
        } finally {
            setLoading(false);
        }
    };

    const handleEnroll = async () => {
        if (!user) {
            navigate('/login?redirect=/courses/' + slug);
            return;
        }

        if (course.is_free) {
            setEnrolling(true);
            try {
                // Free course: instant enrollment
                await api.post('/enrollments/dev-enroll', { courseId: course._id });
                toast.success('🎉 Successfully enrolled! Start learning now.');
                setEnrolled(true);
            } catch (err) {
                toast.error(err.response?.data?.message || 'Enrollment failed');
            } finally {
                setEnrolling(false);
            }
        } else {
            // Paid course: Go to checkout
            navigate(`/checkout/${slug}`);
        }
    };

    const totalLessons = sections.reduce((acc, s) => acc + (s.lessons?.length || 0), 0);

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!course) return null;

    return (
        <div className="max-w-7xl mx-auto py-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left - Course Info */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Breadcrumb */}
                    <div className="text-sm text-gray-500">
                        <Link to="/courses" className="hover:text-primary">Courses</Link> / {course.category} / {course.title}
                    </div>

                    {/* Title Section */}
                    <div>
                        <div className="flex items-center gap-3 mb-3">
                            <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">{course.category}</span>
                            <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm">{course.level}</span>
                        </div>
                        <h1 className="text-3xl font-bold text-gray-900 mb-4">{course.title}</h1>
                        <p className="text-gray-600 text-lg">{course.short_description}</p>
                        <div className="flex items-center gap-6 mt-4 text-sm text-gray-500">
                            <span className="flex items-center gap-1"><FaStar className="text-yellow-400" /> {course.average_rating}</span>
                            <span className="flex items-center gap-1"><FaUsers /> {course.enrollment_count} students</span>
                            <span className="flex items-center gap-1"><FaClock /> {course.duration_hours || 0} hours</span>
                            <span className="flex items-center gap-1"><FaVideo /> {totalLessons} lessons</span>
                        </div>
                    </div>

                    {/* Thumbnail */}
                    <img
                        src={course.thumbnail_url || 'https://placehold.co/800x400/6366f1/white?text=Course'}
                        alt={course.title}
                        className="w-full h-64 object-cover rounded-2xl"
                    />

                    {/* Description */}
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 mb-3">About This Course</h2>
                        <p className="text-gray-600 leading-relaxed whitespace-pre-line">{course.description}</p>
                    </div>

                    {/* What You'll Learn */}
                    {course.what_you_learn?.length > 0 && (
                        <div className="bg-primary/5 rounded-2xl p-6">
                            <h2 className="text-xl font-bold text-gray-900 mb-4">What You'll Learn</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {course.what_you_learn.map((item, i) => (
                                    <div key={i} className="flex items-start gap-2">
                                        <FaCheck className="text-green-500 mt-1 flex-shrink-0" />
                                        <span className="text-gray-700">{item}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Curriculum */}
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Course Curriculum</h2>
                        <div className="space-y-3">
                            {sections.map((section, sIdx) => (
                                <div key={section._id} className="border border-gray-200 rounded-xl overflow-hidden">
                                    <div className="bg-gray-50 px-5 py-3 font-medium text-gray-900 flex justify-between">
                                        <span>Section {sIdx + 1}: {section.title}</span>
                                        <span className="text-sm text-gray-500">{section.lessons?.length || 0} lessons</span>
                                    </div>
                                    <div className="divide-y divide-gray-100">
                                        {(section.lessons || []).map((lesson, lIdx) => (
                                            <div key={lesson._id} className="px-5 py-3 flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    {lesson.is_preview ? (
                                                        <FaPlay className="text-primary text-sm" />
                                                    ) : (
                                                        <FaLock className="text-gray-400 text-sm" />
                                                    )}
                                                    <span className="text-gray-700 text-sm">{lesson.title}</span>
                                                    {lesson.pdfs?.length > 0 && <FaFilePdf className="text-red-400 text-xs" />}
                                                </div>
                                                {lesson.is_preview && (
                                                    <span className="text-xs text-primary font-medium">Preview</span>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Instructor */}
                    {course.instructor?.name && (
                        <div className="bg-white border border-gray-200 rounded-2xl p-6">
                            <h2 className="text-xl font-bold text-gray-900 mb-4">Instructor</h2>
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-white text-2xl font-bold">
                                    {course.instructor.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-900">{course.instructor.name}</h3>
                                    <p className="text-gray-600 text-sm">{course.instructor.bio}</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right - Pricing Card */}
                <div className="lg:col-span-1">
                    <div className="bg-white border border-gray-200 rounded-2xl p-6 sticky top-24 shadow-lg">
                        <div className="mb-6">
                            {course.is_free ? (
                                <div className="text-3xl font-bold text-green-600">Free</div>
                            ) : (
                                <div>
                                    <div className="text-3xl font-bold text-gray-900">₹{course.final_price || course.price}</div>
                                    {course.discount_percent > 0 && (
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-gray-400 line-through">₹{course.price}</span>
                                            <span className="bg-green-100 text-green-700 text-sm px-2 py-0.5 rounded">{course.discount_percent}% off</span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {enrolled ? (
                            <Link
                                to={`/dashboard/courses/${slug}`}
                                className="block w-full text-center bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-xl transition-colors"
                            >
                                ▶ Continue Learning
                            </Link>
                        ) : (
                            <button
                                onClick={handleEnroll}
                                disabled={enrolling}
                                className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3 px-6 rounded-xl transition-colors disabled:opacity-50"
                            >
                                {enrolling ? 'Enrolling...' : course.is_free ? '🎓 Enroll for Free' : '🛒 Buy Now'}
                            </button>
                        )}

                        {!enrolled && !course.is_free && (
                            <button
                                onClick={() => addToCart(course)}
                                className="w-full mt-3 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-3 px-6 rounded-xl transition-colors flex items-center justify-center gap-2"
                            >
                                <FaShoppingCart /> Add to Cart
                            </button>
                        )}

                        <div className="mt-6 space-y-3 text-sm text-gray-600">
                            <div className="flex justify-between"><span>Duration</span><span className="font-medium">{course.duration_hours || 0} hours</span></div>
                            <div className="flex justify-between"><span>Lessons</span><span className="font-medium">{totalLessons}</span></div>
                            <div className="flex justify-between"><span>Level</span><span className="font-medium">{course.level}</span></div>
                            <div className="flex justify-between"><span>Category</span><span className="font-medium">{course.category}</span></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CourseDetail;
