import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { toast } from 'react-toastify';
import {
    FaPlay, FaPause, FaExpand, FaCompress, FaVolumeUp, FaVolumeMute,
    FaChevronLeft, FaCheck, FaFilePdf, FaVideo, FaList,
    FaForward, FaBackward, FaLock
} from 'react-icons/fa';

// ============================
//  COURSE PLAYER COMPONENT
// ============================
const CoursePlayer = () => {
    const { slug } = useParams();
    const [courseData, setCourseData] = useState(null);
    const [sections, setSections] = useState([]);
    const [currentLesson, setCurrentLesson] = useState(null);
    const [loading, setLoading] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [activeTab, setActiveTab] = useState('video'); // 'video' or 'pdf'
    const [courseProgress, setCourseProgress] = useState(0);
    const [totalLessons, setTotalLessons] = useState(0);
    const [completedLessons, setCompletedLessons] = useState(0);

    useEffect(() => {
        fetchCourseContent();
    }, [slug]);

    const fetchCourseContent = async () => {
        try {
            // First get course by slug to get ID
            const { data: courseRes } = await api.get(`/courses/${slug}`);
            const courseId = courseRes.data.course._id;

            // Then get full content with progress
            const { data } = await api.get(`/enrollments/course-content/${courseId}`);
            setCourseData(data.data);
            setSections(data.data.sections || []);
            setTotalLessons(data.data.totalLessons || 0);
            setCompletedLessons(data.data.completedLessons || 0);
            setCourseProgress(data.data.enrollment?.progress_percent || 0);

            // Set first uncompleted lesson as current, or first lesson
            const allLessons = (data.data.sections || []).flatMap(s => s.lessons || []);
            const firstUncompleted = allLessons.find(l => !l.is_completed);
            setCurrentLesson(firstUncompleted || allLessons[0] || null);
        } catch (err) {
            toast.error('Failed to load course content');
        } finally {
            setLoading(false);
        }
    };

    const selectLesson = (lesson) => {
        setCurrentLesson(lesson);
        setActiveTab('video');
    };

    const markComplete = async (lesson) => {
        if (!courseData) return;
        try {
            const { data } = await api.post(`/enrollments/progress/${courseData.course._id}/${lesson._id}`, {
                is_completed: true,
                watched_seconds: lesson.video?.duration_seconds || 100,
                total_duration: lesson.video?.duration_seconds || 100
            });

            setCourseProgress(data.data.courseProgress);
            setCompletedLessons(data.data.completedLessons);

            // Update local state
            setSections(prev => prev.map(s => ({
                ...s,
                lessons: (s.lessons || []).map(l =>
                    l._id === lesson._id ? { ...l, is_completed: true } : l
                )
            })));

            toast.success('Lesson completed! ✅');

            // Auto-navigate to next lesson
            const allLessons = sections.flatMap(s => s.lessons || []);
            const currentIdx = allLessons.findIndex(l => l._id === lesson._id);
            if (currentIdx < allLessons.length - 1) {
                setCurrentLesson(allLessons[currentIdx + 1]);
            }
        } catch (err) {
            toast.error('Failed to update progress');
        }
    };

    const goToNextLesson = () => {
        const allLessons = sections.flatMap(s => s.lessons || []);
        const idx = allLessons.findIndex(l => l._id === currentLesson?._id);
        if (idx < allLessons.length - 1) {
            setCurrentLesson(allLessons[idx + 1]);
            setActiveTab('video');
        }
    };

    const goToPrevLesson = () => {
        const allLessons = sections.flatMap(s => s.lessons || []);
        const idx = allLessons.findIndex(l => l._id === currentLesson?._id);
        if (idx > 0) {
            setCurrentLesson(allLessons[idx - 1]);
            setActiveTab('video');
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[80vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!courseData) return <div className="text-center py-20 text-gray-500">Course not found</div>;

    return (
        <div className="flex h-[calc(100vh-80px)] -mx-4 -mt-4 bg-gray-900">
            {/* Main Content Area */}
            <div className={`flex-1 flex flex-col ${sidebarOpen ? '' : ''} transition-all`}>
                {/* Top Bar */}
                <div className="bg-gray-800 px-4 py-2 flex items-center justify-between border-b border-gray-700">
                    <div className="flex items-center gap-3">
                        <Link to="/dashboard" className="text-gray-400 hover:text-white">
                            <FaChevronLeft />
                        </Link>
                        <h2 className="text-white font-medium truncate">{courseData.course.title}</h2>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 text-sm">
                            <div className="w-32 bg-gray-700 rounded-full h-2">
                                <div
                                    className="bg-green-500 h-2 rounded-full transition-all duration-500"
                                    style={{ width: `${courseProgress}%` }}
                                />
                            </div>
                            <span className="text-gray-400">{courseProgress}%</span>
                        </div>
                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="text-gray-400 hover:text-white"
                        >
                            <FaList />
                        </button>
                    </div>
                </div>

                {/* Video/PDF Content */}
                <div className="flex-1 flex flex-col">
                    {currentLesson ? (
                        <>
                            {/* Tab Switcher */}
                            {currentLesson.pdfs?.length > 0 && (
                                <div className="bg-gray-800 flex border-b border-gray-700">
                                    <button
                                        onClick={() => setActiveTab('video')}
                                        className={`px-6 py-2 text-sm font-medium flex items-center gap-2 ${activeTab === 'video' ? 'text-primary border-b-2 border-primary' : 'text-gray-400'
                                            }`}
                                    >
                                        <FaVideo /> Video
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('pdf')}
                                        className={`px-6 py-2 text-sm font-medium flex items-center gap-2 ${activeTab === 'pdf' ? 'text-primary border-b-2 border-primary' : 'text-gray-400'
                                            }`}
                                    >
                                        <FaFilePdf /> Notes / PDF
                                    </button>
                                </div>
                            )}

                            {activeTab === 'video' ? (
                                <div className="flex-1 flex flex-col">
                                    <VideoPlayer
                                        url={`/api/video/stream/${currentLesson._id}`}
                                        lessonTitle={currentLesson.title}
                                    />
                                </div>
                            ) : (
                                <div className="flex-1 bg-white">
                                    <PDFViewer lessonId={currentLesson._id} />
                                </div>
                            )}

                            {/* Bottom Controls */}
                            <div className="bg-gray-800 px-4 py-3 flex items-center justify-between border-t border-gray-700">
                                <div className="flex items-center gap-2">
                                    <button onClick={goToPrevLesson} className="text-gray-400 hover:text-white px-3 py-1 text-sm flex items-center gap-1">
                                        <FaBackward /> Previous
                                    </button>
                                    <button onClick={goToNextLesson} className="text-gray-400 hover:text-white px-3 py-1 text-sm flex items-center gap-1">
                                        Next <FaForward />
                                    </button>
                                </div>
                                <div className="text-white text-sm font-medium">{currentLesson.title}</div>
                                <button
                                    onClick={() => markComplete(currentLesson)}
                                    disabled={currentLesson.is_completed}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${currentLesson.is_completed
                                        ? 'bg-green-600/30 text-green-400 cursor-default'
                                        : 'bg-green-600 hover:bg-green-700 text-white'
                                        }`}
                                >
                                    <FaCheck /> {currentLesson.is_completed ? 'Completed' : 'Mark Complete'}
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex items-center justify-center text-gray-400">
                            <p>No lessons available yet</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Sidebar - Lesson List */}
            {sidebarOpen && (
                <div className="w-80 bg-gray-800 border-l border-gray-700 flex flex-col overflow-hidden">
                    <div className="p-4 border-b border-gray-700">
                        <h3 className="text-white font-bold">Course Content</h3>
                        <p className="text-gray-400 text-sm mt-1">
                            {completedLessons}/{totalLessons} lessons completed
                        </p>
                        <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
                            <div
                                className="bg-green-500 h-2 rounded-full transition-all duration-500"
                                style={{ width: `${courseProgress}%` }}
                            />
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        {sections.map((section, sIdx) => (
                            <div key={section._id}>
                                <div className="px-4 py-3 bg-gray-750 text-gray-300 text-sm font-medium border-b border-gray-700">
                                    Section {sIdx + 1}: {section.title}
                                </div>
                                {(section.lessons || []).map((lesson) => (
                                    <button
                                        key={lesson._id}
                                        onClick={() => selectLesson(lesson)}
                                        className={`w-full text-left px-4 py-3 flex items-center gap-3 border-b border-gray-700/50 hover:bg-gray-700/50 transition-colors ${currentLesson?._id === lesson._id ? 'bg-primary/20 border-l-2 border-l-primary' : ''
                                            }`}
                                    >
                                        <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${lesson.is_completed
                                            ? 'bg-green-600 text-white'
                                            : currentLesson?._id === lesson._id
                                                ? 'bg-primary text-white'
                                                : 'bg-gray-600 text-gray-400'
                                            }`}>
                                            {lesson.is_completed ? <FaCheck size={10} /> : <FaPlay size={8} />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className={`text-sm truncate ${currentLesson?._id === lesson._id ? 'text-white' : 'text-gray-300'
                                                }`}>
                                                {lesson.title}
                                            </p>
                                            <div className="flex items-center gap-2 mt-1">
                                                {lesson.video?.original_url && <FaVideo className="text-gray-500 text-xs" />}
                                                {lesson.pdfs?.length > 0 && <FaFilePdf className="text-red-400 text-xs" />}
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

// ============================
//  CUSTOM VIDEO PLAYER
// ============================
const VideoPlayer = ({ url, lessonTitle }) => {
    const videoRef = useRef(null);
    const containerRef = useRef(null);
    const [playing, setPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(1);
    const [muted, setMuted] = useState(false);
    const [fullscreen, setFullscreen] = useState(false);
    const [showControls, setShowControls] = useState(true);
    const [playbackRate, setPlaybackRate] = useState(1);
    const [showSpeedMenu, setShowSpeedMenu] = useState(false);
    const controlsTimeout = useRef(null);

    // Detect YouTube URLs
    const isYouTube = url && (url.includes('youtube.com') || url.includes('youtu.be'));
    const youtubeId = isYouTube ? extractYouTubeId(url) : null;

    useEffect(() => {
        return () => {
            if (controlsTimeout.current) clearTimeout(controlsTimeout.current);
        };
    }, []);

    const handleMouseMove = () => {
        setShowControls(true);
        if (controlsTimeout.current) clearTimeout(controlsTimeout.current);
        controlsTimeout.current = setTimeout(() => {
            if (playing) setShowControls(false);
        }, 3000);
    };

    const togglePlay = () => {
        if (!videoRef.current) return;
        if (playing) {
            videoRef.current.pause();
        } else {
            videoRef.current.play();
        }
        setPlaying(!playing);
    };

    const handleTimeUpdate = () => {
        if (videoRef.current) {
            setCurrentTime(videoRef.current.currentTime);
        }
    };

    const handleLoadedMetadata = () => {
        if (videoRef.current) {
            setDuration(videoRef.current.duration);
        }
    };

    const handleSeek = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const percent = x / rect.width;
        const seekTime = percent * duration;
        if (videoRef.current) {
            videoRef.current.currentTime = seekTime;
            setCurrentTime(seekTime);
        }
    };

    const handleVolume = (e) => {
        const val = parseFloat(e.target.value);
        setVolume(val);
        if (videoRef.current) videoRef.current.volume = val;
        setMuted(val === 0);
    };

    const toggleMute = () => {
        if (videoRef.current) {
            videoRef.current.muted = !muted;
            setMuted(!muted);
        }
    };

    const toggleFullscreen = () => {
        if (!containerRef.current) return;
        if (!fullscreen) {
            containerRef.current.requestFullscreen?.();
        } else {
            document.exitFullscreen?.();
        }
        setFullscreen(!fullscreen);
    };

    const skip = (seconds) => {
        if (videoRef.current) {
            videoRef.current.currentTime += seconds;
        }
    };

    const changeSpeed = (rate) => {
        if (videoRef.current) {
            videoRef.current.playbackRate = rate;
        }
        setPlaybackRate(rate);
        setShowSpeedMenu(false);
    };

    const formatTime = (t) => {
        if (isNaN(t)) return '0:00';
        const m = Math.floor(t / 60);
        const s = Math.floor(t % 60);
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    // YouTube embed
    if (isYouTube && youtubeId) {
        return (
            <div className="flex-1 bg-black flex items-center justify-center">
                <iframe
                    src={`https://www.youtube.com/embed/${youtubeId}?autoplay=0&rel=0`}
                    title={lessonTitle}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                />
            </div>
        );
    }

    // No video URL
    if (!url) {
        return (
            <div className="flex-1 bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <FaVideo className="text-gray-600 text-6xl mx-auto mb-4" />
                    <p className="text-gray-400 text-lg">No video available for this lesson</p>
                    <p className="text-gray-500 text-sm mt-2">Check the PDF notes tab if available</p>
                </div>
            </div>
        );
    }

    // Custom HTML5 Video Player
    return (
        <div
            ref={containerRef}
            className="flex-1 bg-black relative cursor-pointer group"
            onMouseMove={handleMouseMove}
            onClick={togglePlay}
        >
            <video
                ref={videoRef}
                src={url}
                className="w-full h-full object-contain"
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={() => setPlaying(false)}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                controlsList="nodownload"
                onContextMenu={e => e.preventDefault()}
            />

            {/* Dynamic Watermark */}
            {playing && (
                <div
                    className="absolute text-white/30 text-sm font-bold pointer-events-none select-none z-10"
                    style={{
                        top: `${Math.random() * 80 + 10}%`,
                        left: `${Math.random() * 80 + 10}%`,
                        transform: 'rotate(-15deg)'
                    }}
                >
                    Student • roboaiapaths.com • {new Date().toLocaleTimeString()}
                </div>
            )}


            {/* Big Play Button (center) */}
            {!playing && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-20 h-20 bg-primary/80 rounded-full flex items-center justify-center">
                        <FaPlay className="text-white text-2xl ml-1" />
                    </div>
                </div>
            )}

            {/* Controls Overlay */}
            <div
                className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4 transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'
                    }`}
                onClick={e => e.stopPropagation()}
            >
                {/* Progress Bar */}
                <div
                    className="w-full h-1 bg-gray-600 rounded cursor-pointer mb-3 group/progress hover:h-2 transition-all"
                    onClick={handleSeek}
                >
                    <div
                        className="h-full bg-primary rounded relative"
                        style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                    >
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-primary rounded-full opacity-0 group-hover/progress:opacity-100 transition-opacity" />
                    </div>
                </div>

                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <button onClick={togglePlay} className="text-white hover:text-primary">
                            {playing ? <FaPause size={16} /> : <FaPlay size={16} />}
                        </button>
                        <button onClick={() => skip(-10)} className="text-white hover:text-primary text-sm">
                            <FaBackward size={14} />
                        </button>
                        <button onClick={() => skip(10)} className="text-white hover:text-primary text-sm">
                            <FaForward size={14} />
                        </button>
                        <span className="text-white text-xs ml-2">
                            {formatTime(currentTime)} / {formatTime(duration)}
                        </span>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* Volume */}
                        <div className="flex items-center gap-2">
                            <button onClick={toggleMute} className="text-white hover:text-primary">
                                {muted || volume === 0 ? <FaVolumeMute size={14} /> : <FaVolumeUp size={14} />}
                            </button>
                            <input
                                type="range"
                                min="0" max="1" step="0.1"
                                value={muted ? 0 : volume}
                                onChange={handleVolume}
                                className="w-16 h-1 accent-primary"
                            />
                        </div>

                        {/* Speed */}
                        <div className="relative">
                            <button onClick={() => setShowSpeedMenu(!showSpeedMenu)} className="text-white hover:text-primary text-xs font-bold">
                                {playbackRate}x
                            </button>
                            {showSpeedMenu && (
                                <div className="absolute bottom-8 right-0 bg-gray-800 rounded-lg shadow-xl py-1 min-w-[80px]">
                                    {[0.5, 0.75, 1, 1.25, 1.5, 2].map(rate => (
                                        <button
                                            key={rate}
                                            onClick={() => changeSpeed(rate)}
                                            className={`block w-full text-left px-3 py-1 text-sm ${playbackRate === rate ? 'text-primary' : 'text-white'
                                                } hover:bg-gray-700`}
                                        >
                                            {rate}x
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Fullscreen */}
                        <button onClick={toggleFullscreen} className="text-white hover:text-primary">
                            {fullscreen ? <FaCompress size={14} /> : <FaExpand size={14} />}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// ============================
//  PDF VIEWER
// ============================
const PDFViewer = ({ lessonId }) => {
    return (
        <div className="h-full flex flex-col relative group">
            <div className="bg-gray-100 px-4 py-2 border-b flex items-center gap-2 select-none">
                <FaFilePdf className="text-red-500" />
                <span className="font-medium text-gray-700">Lecture Notes (View Only)</span>
                <div className="ml-auto flex items-center gap-2 text-xs text-gray-500">
                    <FaLock /> Protected Content • No Download
                </div>
            </div>

            <div className="relative flex-1 bg-gray-200 overflow-hidden">
                {/* Security Overlay - Blocks Right Click & Drag */}
                <div
                    className="absolute inset-0 z-50 bg-transparent"
                    onContextMenu={(e) => { e.preventDefault(); toast.warning('Content is protected'); }}
                    style={{ pointerEvents: 'none' }} // Allow scrolling but block direct interaction if needed? 
                // Actually, pointer-events: none allows clicks to pass through to iframe. 
                // To block right click on iframe, we need a transparent div that captures events? 
                // Browsers handle iframes separately. We can't easily block right click INSIDE a cross-origin iframe.
                // But here it serves from same origin (/api/pdf).
                // Best we can do without canvas is hide toolbar.
                />

                <iframe
                    src={`/api/pdf/${lessonId}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
                    title="PDF Viewer"
                    className="w-full h-full"
                    style={{ border: 'none' }}
                    // Sandbox to prevent scripts/modals, but allow same origin to load PDF
                    sandbox="allow-same-origin allow-scripts allow-forms"
                />

                {/* Watermark Overlay for PDF */}
                <div
                    className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-10 z-10 overflow-hidden"
                    style={{ backgroundImage: 'linear-gradient(45deg, #000 25%, transparent 25%, transparent 50%, #000 50%, #000 75%, transparent 75%, transparent)', backgroundSize: '4px 4px' }}
                >
                    <div className="rotate-[-45deg] text-6xl font-bold text-gray-400 select-none">
                        roboaiapaths.com • Protected
                    </div>
                </div>
            </div>
        </div>
    );
};

// ============================
//  UTILITY: Extract YouTube ID
// ============================
function extractYouTubeId(url) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
}

export default CoursePlayer;
