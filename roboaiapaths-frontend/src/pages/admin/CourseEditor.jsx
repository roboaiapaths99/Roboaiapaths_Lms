import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import api from '../../utils/api';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import CurriculumEditor from '../../components/admin/CurriculumEditor';
import { toast } from 'react-toastify';

const CourseEditor = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const isEditMode = !!slug;
    const [loading, setLoading] = useState(isEditMode);
    const [courseId, setCourseId] = useState(null);

    const { register, handleSubmit, setValue, formState: { errors } } = useForm();

    useEffect(() => {
        if (isEditMode) {
            const fetchCourse = async () => {
                try {
                    const { data } = await api.get(`/courses/${slug}`);
                    const course = data.data.course;
                    setCourseId(course._id);

                    // Populate form
                    setValue('title', course.title);
                    setValue('short_description', course.short_description);
                    setValue('description', course.description);
                    setValue('category', course.category);
                    setValue('level', course.level);
                    setValue('price', course.price);
                    setValue('discount_percent', course.discount_percent);
                    setValue('thumbnail_url', course.thumbnail_url);
                    setValue('instructor_name', course.instructor?.name);
                    // Handle arrays (what_you_learn, prerequisites) - need custom logic or text area split
                    setValue('what_you_learn', course.what_you_learn.join('\\n'));
                    setValue('prerequisites', course.prerequisites.join('\\n'));

                } catch (error) {
                    toast.error('Failed to fetch course details');
                    navigate('/admin');
                } finally {
                    setLoading(false);
                }
            };
            fetchCourse();
        }
    }, [slug, isEditMode, navigate, setValue]);

    const onSubmit = async (data) => {
        try {
            // Format arrays
            const formattedData = {
                ...data,
                what_you_learn: data.what_you_learn.split('\\n').filter(i => i.trim()),
                prerequisites: data.prerequisites.split('\\n').filter(i => i.trim()),
                instructor: {
                    name: data.instructor_name
                }
            };

            if (isEditMode) {
                await api.patch(`/courses/${courseId}`, formattedData);
                toast.success('Course updated successfully');
            } else {
                const res = await api.post('/courses', formattedData);
                toast.success('Course created successfully');
                // Redirect to edit mode to add curriculum
                if (res.data?.data?.course?.slug) {
                    navigate(`/admin/courses/${res.data.data.course.slug}/edit`);
                } else {
                    navigate('/admin');
                }
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to save course');
        }
    };

    if (loading) return <Loader fullScreen />;

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-8">
                {isEditMode ? 'Edit Course' : 'Create New Course'}
            </h1>

            <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-6 rounded-xl shadow-md space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input
                        label="Course Title"
                        name="title"
                        {...register('title', { required: 'Title is required' })}
                        error={errors.title}
                    />
                    <Input
                        label="Thumbnail URL"
                        name="thumbnail_url"
                        placeholder="https://..."
                        {...register('thumbnail_url', { required: 'Thumbnail URL is required' })}
                        error={errors.thumbnail_url}
                    />
                </div>

                <Input
                    label="Short Description"
                    name="short_description"
                    {...register('short_description', { required: 'Short description is required', maxLength: 160 })}
                    error={errors.short_description}
                />

                <div>
                    <label className="block text-gray-700 font-medium mb-1">Full Description</label>
                    <textarea
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg h-32"
                        {...register('description', { required: 'Description is required' })}
                    ></textarea>
                    {errors.description && <p className="text-red-500 text-sm">{errors.description.message}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">Category</label>
                        <select
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                            {...register('category', { required: 'Category is required' })}
                        >
                            <option value="">Select Category</option>
                            <option value="Robotics">Robotics</option>
                            <option value="AI">AI</option>
                            <option value="Coding">Coding</option>
                            <option value="Web Development">Web Development</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">Level</label>
                        <select
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                            {...register('level', { required: 'Level is required' })}
                        >
                            <option value="">Select Level</option>
                            <option value="Beginner">Beginner</option>
                            <option value="Intermediate">Intermediate</option>
                            <option value="Advanced">Advanced</option>
                        </select>
                    </div>
                    <Input
                        label="Instructor Name"
                        name="instructor_name"
                        {...register('instructor_name')}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Input
                        label="Price (₹)"
                        type="number"
                        name="price"
                        {...register('price', { required: 'Price is required', min: 0 })}
                        error={errors.price}
                    />
                    <Input
                        label="Discount (%)"
                        type="number"
                        name="discount_percent"
                        {...register('discount_percent', { min: 0, max: 100 })}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">What You'll Learn (One per line)</label>
                        <textarea
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg h-32"
                            {...register('what_you_learn')}
                        ></textarea>
                    </div>
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">Prerequisites (One per line)</label>
                        <textarea
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg h-32"
                            {...register('prerequisites')}
                        ></textarea>
                    </div>
                </div>

                <div className="flex justify-end space-x-4">
                    <Button variant="secondary" onClick={() => navigate('/admin')}>Cancel</Button>
                    <Button type="submit">Save Course</Button>
                </div>
            </form>

            {/* Curriculum Editor Placeholer - Only show in Edit Mode */}
            {isEditMode && (
                <div className="mt-8 bg-white p-6 rounded-xl shadow-md">
                    <h2 className="text-2xl font-bold mb-4">Curriculum</h2>
                    {/* <p className="text-gray-500">Curriculum editing coming soon...</p> */}
                    <CurriculumEditor courseId={courseId} />
                </div>
            )}
        </div>
    );
};

export default CourseEditor;
