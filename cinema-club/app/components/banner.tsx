import React, { useState, useRef } from "react"; 

export function Banner() {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [muted, setMuted] = useState(true);

    const toggleMute = () => {
        if (videoRef.current) {
            videoRef.current.muted = !videoRef.current.muted;
            setMuted(videoRef.current.muted);
        }
    };

    const handleFullscreen = () => {
        if (videoRef.current) {
            if (videoRef.current.requestFullscreen) {
                videoRef.current.requestFullscreen();
            }
        }
    };

    return (
        <div className="banner w-full relative">
            <video 
                autoPlay 
                loop 
                muted 
                disablePictureInPicture 
                ref={videoRef}
                className="w-full object-cover">
                <source src="../../videos/CINEMA.mp4" type="video/mp4" />
            </video>
            <div className="absolute inset-0 bg-black opacity-30" />
            <div className="pointer-events-none absolute bottom-0 w-full h-full"
                 style={{
                     background: "linear-gradient(to bottom, transparent, #1e1c1d 80%)",
                     // Optionally add blur:
                     //backdropFilter: "blur(4px)",
                 }}
            />
            <div className="absolute left-0 right-0 top-1/4 flex flex-col items-center text-center z-10">
                <h1 className="relative w-[max-content] animate-typewriter ">Absolute Cinema.</h1>
                <p className="mt-2">Experience movies like never before!</p>
            </div>
        </div>
    );
}