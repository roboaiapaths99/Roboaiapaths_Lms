import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { FaPlus, FaTrash, FaSave, FaArrowLeft, FaChevronDown, FaChevronUp, FaVideo, FaFilePdf, FaEye } from 'react-icons/fa';

const CourseEditor = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditing = !!id;

    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('details');
    const [course, setCourse] = useState({
        title: '',
        short_description: '',
        description: '',
        category: 'Robotics',
        level: 'Beginner',
        price: 499,
        discount_percent: 0,
        is_free: false,
        thumbnail_url: 'https://placehold.co/600x400/6366f1/white?text=Course+Thumbnail',
        instructor: { name: '', bio: '', photo_url: '' },
        what_you_learn: [''],
        prerequisites: [''],
        duration_hours: 0,
        is_published: false
    });
    const [sections, setSections] = useState([]);
    const [expandedSections, setExpandedSections] = useState({});

    useEffect(() => {
        if (isEditing) {
            fetchCourse();
        }
    }, [id]);

    const fetchCourse = async () => {
        try {
            const { data } = await api.get(`/courses/by-id/${id}`);
            setCourse(data.data.course);
            setSections(data.data.sections || []);
        } catch (err) {
            toast.error('Failed to load course');
        }
    };

    // ========== COURSE DETAILS ==========
    const handleCourseChange = (field, value) => {
        setCourse(prev => ({ ...prev, [field]: value }));
    };

    const handleInstructorChange = (field, value) => {
        setCourse(prev => ({
            ...prev,
            instructor: { ...prev.instructor, [field]: value }
        }));
    };

    const handleArrayChange = (field, index, value) => {
        setCourse(prev => {
            const arr = [...(prev[field] || [])];
            arr[index] = value;
            return { ...prev, [field]: arr };
        });
    };

    const addArrayItem = (field) => {
        setCourse(prev => ({ ...prev, [field]: [...(prev[field] || []), ''] }));
    };

    const removeArrayItem = (field, index) => {
        setCourse(prev => ({
            ...prev,
            [field]: (prev[field] || []).filter((_, i) => i !== index)
        }));
    };

    const saveCourse = async () => {
        setLoading(true);
        try {
            if (isEditing) {
                const { data } = await api.patch(`/courses/${id}`, course);
                setCourse(data.data.course);
                toast.success('Course updated!');
            } else {
                const { data } = await api.post('/courses', course);
                toast.success('Course created!');
                navigate(`/courses/edit/${data.data.course._id}`);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to save course');
        } finally {
            setLoading(false);
        }
    };

    // ========== SECTIONS ==========
    const addSection = async () => {
        if (!isEditing) {
            toast.error('Save the course first before adding sections');
            return;
        }
        try {
            const { data } = await api.post(`/courses/${id}/sections`, {
                title: `Section ${sections.length + 1}`,
                order: sections.length + 1
            });
            setSections(prev => [...prev, { ...data.data.section, lessons: [] }]);
            setExpandedSections(prev => ({ ...prev, [data.data.section._id]: true }));
            toast.success('Section added');
        } catch (err) {
            toast.error('Failed to add section');
        }
    };

    const updateSection = async (sectionId, title) => {
        try {
            await api.patch(`/sections/${sectionId}`, { title });
            setSections(prev => prev.map(s => s._id === sectionId ? { ...s, title } : s));
        } catch (err) {
            toast.error('Failed to update section');
        }
    };

    const deleteSection = async (sectionId) => {
        if (!window.confirm('Delete this section and all its lessons?')) return;
        try {
            await api.delete(`/sections/${sectionId}`);
            setSections(prev => prev.filter(s => s._id !== sectionId));
            toast.success('Section deleted');
        } catch (err) {
            toast.error('Failed to delete section');
        }
    };

    // ========== LESSONS ==========
    const addLesson = async (sectionId) => {
        const section = sections.find(s => s._id === sectionId);
        const lessonCount = section?.lessons?.length || 0;
        try {
            const { data } = await api.post(`/sections/${sectionId}/lessons`, {
                title: `Lesson ${lessonCount + 1}`,
                order: lessonCount + 1,
                section_id: sectionId
            });
            setSections(prev => prev.map(s => {
                if (s._id === sectionId) {
                    return { ...s, lessons: [...(s.lessons || []), data.data.lesson] };
                }
                return s;
            }));
            toast.success('Lesson added');
        } catch (err) {
            toast.error('Failed to add lesson');
        }
    };

    const updateLesson = async (lessonId, updates) => {
        try {
            const { data } = await api.patch(`/lessons/${lessonId}`, updates);
            setSections(prev => prev.map(s => ({
                ...s,
                lessons: (s.lessons || []).map(l => l._id === lessonId ? data.data.lesson : l)
            })));
        } catch (err) {
            toast.error('Failed to update lesson');
        }
    };

    const deleteLesson = async (sectionId, lessonId) => {
        try {
            await api.delete(`/lessons/${lessonId}`);
            setSections(prev => prev.map(s => {
                if (s._id === sectionId) {
                    return { ...s, lessons: (s.lessons || []).filter(l => l._id !== lessonId) };
                }
                return s;
            }));
            toast.success('Lesson deleted');
        } catch (err) {
            toast.error('Failed to delete lesson');
        }
    };

    const toggleSection = (sId) => {
        setExpandedSections(prev => ({ ...prev, [sId]: !prev[sId] }));
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/courses')} className="text-gray-400 hover:text-white">
                        <FaArrowLeft size={20} />
                    </button>
                    <h1 className="text-2xl font-bold text-white">
                        {isEditing ? 'Edit Course' : 'Create Course'}
                    </h1>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => handleCourseChange('is_published', !course.is_published)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium ${course.is_published
                                ? 'bg-green-600 text-white'
                                : 'bg-gray-700 text-gray-300'
                            }`}
                    >
                        {course.is_published ? '✅ Published' : '📝 Draft'}
                    </button>
                    <button
                        onClick={saveCourse}
                        disabled={loading}
                        className="btn-primary flex items-center gap-2"
                    >
                        <FaSave /> {loading ? 'Saving...' : 'Save Course'}
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-700">
                <button
                    onClick={() => setActiveTab('details')}
                    className={`px-6 py-3 font-medium ${activeTab === 'details' ? 'text-primary border-b-2 border-primary' : 'text-gray-400'}`}
                >
                    Course Details
                </button>
                <button
                    onClick={() => setActiveTab('curriculum')}
                    className={`px-6 py-3 font-medium ${activeTab === 'curriculum' ? 'text-primary border-b-2 border-primary' : 'text-gray-400'}`}
                    disabled={!isEditing}
                >
                    Curriculum {!isEditing && '(Save first)'}
                </button>
            </div>

            {/* DETAILS TAB */}
            {activeTab === 'details' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Left Column */}
                    <div className="space-y-5">
                        <div className="bg-gray-800 rounded-xl p-6 space-y-4">
                            <h3 className="text-lg font-semibold text-white">Basic Info</h3>
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Title</label>
                                <input
                                    value={course.title}
                                    onChange={e => handleCourseChange('title', e.target.value)}
                                    className="input-field"
                                    placeholder="e.g. Introduction to Robotics"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Short Description</label>
                                <input
                                    value={course.short_description}
                                    onChange={e => handleCourseChange('short_description', e.target.value)}
                                    className="input-field"
                                    maxLength={160}
                                    placeholder="Brief course description (max 160 chars)"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Full Description</label>
                                <textarea
                                    value={course.description}
                                    onChange={e => handleCourseChange('description', e.target.value)}
                                    className="input-field min-h-[120px]"
                                    placeholder="Detailed course description..."
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Category</label>
                                    <select
                                        value={course.category}
                                        onChange={e => handleCourseChange('category', e.target.value)}
                                        className="input-field"
                                    >
                                        <option>Robotics</option>
                                        <option>AI</option>
                                        <option>Coding</option>
                                        <option>Web Development</option>
                                        <option>Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Level</label>
                                    <select
                                        value={course.level}
                                        onChange={e => handleCourseChange('level', e.target.value)}
                                        className="input-field"
                                    >
                                        <option>Beginner</option>
                                        <option>Intermediate</option>
                                        <option>Advanced</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Thumbnail URL</label>
                                <input
                                    value={course.thumbnail_url}
                                    onChange={e => handleCourseChange('thumbnail_url', e.target.value)}
                                    className="input-field"
                                    placeholder="https://..."
                                />
                            </div>
                            {course.thumbnail_url && (
                                <img src={course.thumbnail_url} alt="Thumbnail" className="w-full h-40 object-cover rounded-lg" />
                            )}
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-5">
                        {/* Pricing */}
                        <div className="bg-gray-800 rounded-xl p-6 space-y-4">
                            <h3 className="text-lg font-semibold text-white">Pricing</h3>
                            <label className="flex items-center gap-2 text-gray-300">
                                <input
                                    type="checkbox"
                                    checked={course.is_free}
                                    onChange={e => handleCourseChange('is_free', e.target.checked)}
                                    className="rounded"
                                />
                                Free Course
                            </label>
                            {!course.is_free && (
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm text-gray-400 mb-1">Price (₹)</label>
                                        <input
                                            type="number"
                                            value={course.price}
                                            onChange={e => handleCourseChange('price', Number(e.target.value))}
                                            className="input-field"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-400 mb-1">Discount %</label>
                                        <input
                                            type="number"
                                            value={course.discount_percent}
                                            onChange={e => handleCourseChange('discount_percent', Number(e.target.value))}
                                            className="input-field"
                                            min={0} max={100}
                                        />
                                    </div>
                                </div>
                            )}
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Duration (hours)</label>
                                <input
                                    type="number"
                                    value={course.duration_hours}
                                    onChange={e => handleCourseChange('duration_hours', Number(e.target.value))}
                                    className="input-field"
                                />
                            </div>
                        </div>

                        {/* Instructor */}
                        <div className="bg-gray-800 rounded-xl p-6 space-y-4">
                            <h3 className="text-lg font-semibold text-white">Instructor</h3>
                            <input
                                value={course.instructor?.name || ''}
                                onChange={e => handleInstructorChange('name', e.target.value)}
                                className="input-field"
                                placeholder="Instructor Name"
                            />
                            <textarea
                                value={course.instructor?.bio || ''}
                                onChange={e => handleInstructorChange('bio', e.target.value)}
                                className="input-field min-h-[80px]"
                                placeholder="Short bio..."
                            />
                        </div>

                        {/* What You'll Learn */}
                        <div className="bg-gray-800 rounded-xl p-6 space-y-3">
                            <h3 className="text-lg font-semibold text-white">What You'll Learn</h3>
                            {(course.what_you_learn || []).map((item, i) => (
                                <div key={i} className="flex gap-2">
                                    <input
                                        value={item}
                                        onChange={e => handleArrayChange('what_you_learn', i, e.target.value)}
                                        className="input-field flex-1"
                                        placeholder="Learning outcome..."
                                    />
                                    <button onClick={() => removeArrayItem('what_you_learn', i)} className="text-red-400 hover:text-red-300">
                                        <FaTrash />
                                    </button>
                                </div>
                            ))}
                            <button onClick={() => addArrayItem('what_you_learn')} className="text-primary text-sm flex items-center gap-1">
                                <FaPlus /> Add item
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* CURRICULUM TAB */}
            {activeTab === 'curriculum' && isEditing && (
                <div className="space-y-4">
                    {sections.map((section, sIdx) => (
                        <div key={section._id} className="bg-gray-800 rounded-xl overflow-hidden">
                            {/* Section Header */}
                            <div className="flex items-center justify-between p-4 bg-gray-750 cursor-pointer"
                                onClick={() => toggleSection(section._id)}>
                                <div className="flex items-center gap-3 flex-1">
                                    {expandedSections[section._id] ? <FaChevronUp className="text-gray-400" /> : <FaChevronDown className="text-gray-400" />}
                                    <input
                                        value={section.title}
                                        onChange={e => {
                                            setSections(prev => prev.map(s => s._id === section._id ? { ...s, title: e.target.value } : s));
                                        }}
                                        onBlur={e => updateSection(section._id, e.target.value)}
                                        onClick={e => e.stopPropagation()}
                                        className="bg-transparent border-b border-transparent hover:border-gray-600 focus:border-primary text-white font-medium outline-none flex-1"
                                    />
                                    <span className="text-gray-500 text-sm">{(section.lessons || []).length} lessons</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button onClick={(e) => { e.stopPropagation(); addLesson(section._id); }}
                                        className="text-primary hover:text-primary/80 p-1" title="Add Lesson">
                                        <FaPlus />
                                    </button>
                                    <button onClick={(e) => { e.stopPropagation(); deleteSection(section._id); }}
                                        className="text-red-400 hover:text-red-300 p-1" title="Delete Section">
                                        <FaTrash />
                                    </button>
                                </div>
                            </div>

                            {/* Lessons */}
                            {expandedSections[section._id] && (
                                <div className="p-4 space-y-3">
                                    {(section.lessons || []).map((lesson, lIdx) => (
                                        <LessonCard
                                            key={lesson._id}
                                            lesson={lesson}
                                            onUpdate={(updates) => updateLesson(lesson._id, updates)}
                                            onDelete={() => deleteLesson(section._id, lesson._id)}
                                        />
                                    ))}
                                    {(section.lessons || []).length === 0 && (
                                        <p className="text-gray-500 text-sm text-center py-4">No lessons yet. Click + to add one.</p>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}

                    <button onClick={addSection} className="w-full py-3 border-2 border-dashed border-gray-600 text-gray-400 rounded-xl hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-2">
                        <FaPlus /> Add Section
                    </button>
                </div>
            )}
        </div>
    );
};

// ========== Lesson Card Component ==========
const LessonCard = ({ lesson, onUpdate, onDelete }) => {
    const [expanded, setExpanded] = useState(false);
    const [form, setForm] = useState({
        title: lesson.title || '',
        description: lesson.description || '',
        video_url: lesson.video?.original_url || '',
        pdf_title: lesson.pdfs?.[0]?.title || '',
        pdf_url: lesson.pdfs?.[0]?.original_url || '',
        is_preview: lesson.is_preview || false
    });

    const saveLesson = () => {
        const updates = {
            title: form.title,
            description: form.description,
            is_preview: form.is_preview,
            video: {
                original_url: form.video_url,
                duration_seconds: 0
            },
            pdfs: form.pdf_url ? [{ title: form.pdf_title || 'Notes', original_url: form.pdf_url }] : []
        };
        onUpdate(updates);
        toast.success('Lesson saved');
    };

    return (
        <div className="bg-gray-700/50 rounded-lg border border-gray-600">
            <div className="flex items-center justify-between p-3 cursor-pointer" onClick={() => setExpanded(!expanded)}>
                <div className="flex items-center gap-3">
                    <FaVideo className="text-primary text-sm" />
                    <span className="text-white text-sm">{lesson.title}</span>
                    {lesson.is_preview && <span className="text-xs bg-green-600/30 text-green-400 px-2 py-0.5 rounded">Preview</span>}
                    {lesson.video?.original_url && <FaVideo className="text-green-400 text-xs" title="Has video" />}
                    {lesson.pdfs?.length > 0 && <FaFilePdf className="text-red-400 text-xs" title="Has PDF" />}
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="text-red-400 hover:text-red-300">
                        <FaTrash size={12} />
                    </button>
                </div>
            </div>

            {expanded && (
                <div className="p-4 border-t border-gray-600 space-y-3">
                    <div>
                        <label className="block text-xs text-gray-400 mb-1">Lesson Title</label>
                        <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="input-field text-sm" />
                    </div>
                    <div>
                        <label className="block text-xs text-gray-400 mb-1">Description</label>
                        <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="input-field text-sm min-h-[60px]" />
                    </div>
                    <div>
                        <label className="block text-xs text-gray-400 mb-1">📹 Video URL (YouTube, MP4, or any video link)</label>
                        <input value={form.video_url} onChange={e => setForm({ ...form, video_url: e.target.value })} className="input-field text-sm" placeholder="https://www.youtube.com/watch?v=... or direct .mp4 URL" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs text-gray-400 mb-1">📄 PDF Title</label>
                            <input value={form.pdf_title} onChange={e => setForm({ ...form, pdf_title: e.target.value })} className="input-field text-sm" placeholder="Lecture Notes" />
                        </div>
                        <div>
                            <label className="block text-xs text-gray-400 mb-1">📄 PDF URL</label>
                            <input value={form.pdf_url} onChange={e => setForm({ ...form, pdf_url: e.target.value })} className="input-field text-sm" placeholder="https://example.com/notes.pdf" />
                        </div>
                    </div>
                    <label className="flex items-center gap-2 text-gray-300 text-sm">
                        <input type="checkbox" checked={form.is_preview} onChange={e => setForm({ ...form, is_preview: e.target.checked })} />
                        <FaEye /> Free Preview (visible without enrollment)
                    </label>
                    <button onClick={saveLesson} className="btn-primary text-sm py-2">
                        <FaSave className="inline mr-1" /> Save Lesson
                    </button>
                </div>
            )}
        </div>
    );
};

export default CourseEditor;
