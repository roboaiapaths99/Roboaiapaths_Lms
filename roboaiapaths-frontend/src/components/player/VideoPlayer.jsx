import React, { useEffect, useRef } from 'react';
import videojs from 'video.js';
import 'video.js/dist/video-js.css';

const VideoPlayer = ({ src, poster, watermarkText, onEnded, onTimeUpdate }) => {
    const videoRef = useRef(null);
    const playerRef = useRef(null);

    useEffect(() => {
        // Make sure Video.js player is only initialized once
        if (!playerRef.current) {
            const videoElement = document.createElement("video-js");
            videoElement.classList.add('vjs-big-play-centered');
            videoRef.current.appendChild(videoElement);

            const player = playerRef.current = videojs(videoElement, {
                controls: true,
                autoplay: false,
                preload: 'auto',
                fluid: true,
                sources: [{
                    src: src,
                    type: src.endsWith('.m3u8') ? 'application/x-mpegURL' : 'video/mp4'
                }],
                poster: poster
            }, () => {
                videojs.log('player is ready');
                onPlayerReady(player);
            });

        } else {
            // You can update player here [update player through props]
            const player = playerRef.current;
            player.src({ src: src, type: src.endsWith('.m3u8') ? 'application/x-mpegURL' : 'video/mp4' });
            player.poster(poster);
        }
    }, [src, poster]);

    // Dispose the player on unmount
    useEffect(() => {
        const player = playerRef.current;

        return () => {
            if (player && !player.isDisposed()) {
                player.dispose();
                playerRef.current = null;
            }
        };
    }, []);

    const onPlayerReady = (player) => {
        player.on('ended', () => {
            if (onEnded) onEnded();
        });

        player.on('timeupdate', () => {
            if (onTimeUpdate) onTimeUpdate(player.currentTime(), player.duration());
        });
    };

    return (
        <div className="relative w-full h-full">
            <div ref={videoRef} className="w-full h-full" />

            {/* Dynamic Watermark */}
            <div
                className="absolute top-10 left-10 text-white opacity-30 pointer-events-none select-none text-xl font-bold z-50 transform rotate-12"
                style={{
                    top: `${Math.random() * 80}%`,
                    left: `${Math.random() * 80}%`
                }}
            >
                {watermarkText}
            </div>
            {/* Moving Watermark Script can be added here for better protection */}
        </div>
    );
};

export default VideoPlayer;
