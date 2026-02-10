import React, { useState, useEffect } from 'react';
import { FaPlus, FaTrash, FaEdit, FaArrowUp, FaArrowDown, FaVideo, FaFilePdf } from 'react-icons/fa';
import api from '../../utils/api';
import Button from '../common/Button';
import Input from '../common/Input';
import Loader from '../common/Loader';
import { toast } from 'react-toastify';

const CurriculumEditor = ({ courseId }) => {
    const [sections, setSections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingSection, setEditingSection] = useState(null); // ID or 'new'
    const [sectionTitle, setSectionTitle] = useState('');

    // Lesson state
    const [editingLesson, setEditingLesson] = useState(null); // { sectionId, lessonId } or { sectionId, lessonId: 'new' }
    const [lessonForm, setLessonForm] = useState({ title: '', description: '', type: 'video' });
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        fetchCurriculum();
    }, [courseId]);

    const fetchCurriculum = async () => {
        try {
            const { data } = await api.get(`/courses/${courseId}/sections`);
            const sectionsData = data.data.sections;

            // Fetch lessons for each section
            const sectionsWithLessons = await Promise.all(sectionsData.map(async (sec) => {
                const res = await api.get(`/sections/${sec._id}/lessons`);
                return { ...sec, lessons: res.data.data.lessons };
            }));

            setSections(sectionsWithLessons);
        } catch (error) {
            toast.error('Failed to load curriculum');
        } finally {
            setLoading(false);
        }
    };

    // Section Handlers
    const handleSaveSection = async () => {
        try {
            if (editingSection === 'new') {
                await api.post(`/courses/${courseId}/sections`, { title: sectionTitle });
            } else {
                await api.patch(`/sections/${editingSection}`, { title: sectionTitle });
            }
            setEditingSection(null);
            setSectionTitle('');
            fetchCurriculum();
        } catch (error) {
            toast.error('Failed to save section');
        }
    };

    const handleDeleteSection = async (id) => {
        if (!window.confirm('Delete this section and all its lessons?')) return;
        try {
            await api.delete(`/sections/${id}`);
            fetchCurriculum();
        } catch (error) {
            toast.error('Failed to delete section');
        }
    };

    // Lesson Handlers
    const handleSaveLesson = async (sectionId) => {
        try {
            let lessonId = editingLesson.lessonId;
            if (lessonId === 'new') {
                const res = await api.post(`/sections/${sectionId}/lessons`, lessonForm);
                lessonId = res.data.data.lesson._id;
            } else {
                await api.patch(`/lessons/${lessonId}`, lessonForm);
            }

            // Upload logic if file selected? 
            // For simplicity, we can have a separate upload button in the list or handle it here if using FormData.
            // Let's stick to creating lesson first, then uploading.

            setEditingLesson(null);
            setLessonForm({ title: '', description: '', type: 'video' });
            fetchCurriculum();
        } catch (error) {
            toast.error('Failed to save lesson');
        }
    };

    const handleDeleteLesson = async (id) => {
        if (!window.confirm('Delete this lesson?')) return;
        try {
            await api.delete(`/lessons/${id}`);
            fetchCurriculum();
        } catch (error) {
            toast.error('Failed to delete lesson');
        }
    };

    const handleUploadVideo = async (lessonId, file) => {
        if (!file) return;
        const formData = new FormData();
        formData.append('video', file);

        setUploading(true);
        try {
            await api.post(`/videos/upload/${lessonId}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success('Video uploading & processing started');
            fetchCurriculum();
        } catch (error) {
            toast.error('Upload failed');
        } finally {
            setUploading(false);
        }
    };

    if (loading) return <Loader />;

    return (
        <div className="space-y-6">
            {sections.map((section, index) => (
                <div key={section._id} className="border rounded-lg bg-gray-50 overflow-hidden">
                    {/* Section Header */}
                    <div className="p-4 flex justify-between items-center bg-gray-100 border-b">
                        {editingSection === section._id ? (
                            <div className="flex items-center space-x-2 w-full">
                                <Input
                                    value={sectionTitle}
                                    onChange={(e) => setSectionTitle(e.target.value)}
                                    className="mb-0 flex-grow"
                                />
                                <Button size="sm" onClick={handleSaveSection}>Save</Button>
                                <Button size="sm" variant="secondary" onClick={() => setEditingSection(null)}>Cancel</Button>
                            </div>
                        ) : (
                            <>
                                <h3 className="font-bold text-lg">Section {index + 1}: {section.title}</h3>
                                <div className="flex items-center space-x-2">
                                    <button onClick={() => { setEditingSection(section._id); setSectionTitle(section.title); }} className="text-blue-600 hover:text-blue-800"><FaEdit /></button>
                                    <button onClick={() => handleDeleteSection(section._id)} className="text-red-500 hover:text-red-700"><FaTrash /></button>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Lessons List */}
                    <div className="p-4 space-y-4">
                        {section.lessons?.map((lesson, lIndex) => (
                            <div key={lesson._id} className="border rounded p-3 bg-white flex flex-col space-y-2">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center space-x-2">
                                        <span className="text-gray-500">{lIndex + 1}.</span>
                                        {editingLesson?.lessonId === lesson._id ? (
                                            <div className="flex flex-col space-y-2">
                                                <Input
                                                    value={lessonForm.title}
                                                    onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                                                    placeholder="Lesson Title"
                                                    className="mb-0"
                                                />
                                                <textarea
                                                    value={lessonForm.description}
                                                    onChange={(e) => setLessonForm({ ...lessonForm, description: e.target.value })}
                                                    placeholder="Description"
                                                    className="w-full border rounded p-2 text-sm"
                                                />
                                                <div className="flex space-x-2">
                                                    <Button size="sm" onClick={() => handleSaveLesson(section._id)}>Save</Button>
                                                    <Button size="sm" variant="secondary" onClick={() => setEditingLesson(null)}>Cancel</Button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div>
                                                <p className="font-semibold">{lesson.title}</p>
                                                {lesson.video?.hls_playlist_url ? (
                                                    <span className="text-xs text-green-600 flex items-center"><FaVideo className="mr-1" /> Video Uploaded</span>
                                                ) : (
                                                    <span className="text-xs text-red-500 flex items-center"><FaVideo className="mr-1" /> No Video</span>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {editingLesson?.lessonId !== lesson._id && (
                                        <div className="flex items-center space-x-2">
                                            <button onClick={() => {
                                                setEditingLesson({ sectionId: section._id, lessonId: lesson._id });
                                                setLessonForm({ title: lesson.title, description: lesson.description || '', type: 'video' });
                                            }} className="text-blue-600 hover:text-blue-800"><FaEdit /></button>
                                            <button onClick={() => handleDeleteLesson(lesson._id)} className="text-red-500 hover:text-red-700"><FaTrash /></button>
                                        </div>
                                    )}
                                </div>

                                {/* Upload Area */}
                                {!lesson.video?.hls_playlist_url && editingLesson?.lessonId !== lesson._id && (
                                    <div className="mt-2 text-sm">
                                        <input
                                            type="file"
                                            accept="video/*"
                                            onChange={(e) => handleUploadVideo(lesson._id, e.target.files[0])}
                                            disabled={uploading}
                                        />
                                        {uploading && <span className="ml-2 text-blue-500">Uploading...</span>}
                                    </div>
                                )}
                            </div>
                        ))}

                        {/* Add Lesson Button */}
                        {editingLesson?.lessonId === 'new' && editingLesson?.sectionId === section._id ? (
                            <div className="border rounded p-3 bg-white flex flex-col space-y-2">
                                <Input
                                    value={lessonForm.title}
                                    onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                                    placeholder="New Lesson Title"
                                />
                                <div className="flex space-x-2">
                                    <Button size="sm" onClick={() => handleSaveLesson(section._id)}>Add Lesson</Button>
                                    <Button size="sm" variant="secondary" onClick={() => setEditingLesson(null)}>Cancel</Button>
                                </div>
                            </div>
                        ) : (
                            <Button
                                variant="outline"
                                size="sm"
                                className="w-full border-dashed"
                                onClick={() => {
                                    setEditingLesson({ sectionId: section._id, lessonId: 'new' });
                                    setLessonForm({ title: '', description: '', type: 'video' });
                                }}
                            >
                                <FaPlus className="mr-2" /> Add Lesson
                            </Button>
                        )}
                    </div>
                </div>
            ))}

            {/* Add Section Button */}
            {editingSection === 'new' ? (
                <div className="p-4 border rounded bg-white flex items-center space-x-2">
                    <Input
                        value={sectionTitle}
                        onChange={(e) => setSectionTitle(e.target.value)}
                        placeholder="New Section Title"
                        className="mb-0 flex-grow"
                    />
                    <Button onClick={handleSaveSection}>Add Section</Button>
                    <Button variant="secondary" onClick={() => setEditingSection(null)}>Cancel</Button>
                </div>
            ) : (
                <Button onClick={() => { setEditingSection('new'); setSectionTitle(''); }} className="w-full py-4 text-lg">
                    <FaPlus className="mr-2" /> Add Section
                </Button>
            )}
        </div>
    );
};

export default CurriculumEditor;
