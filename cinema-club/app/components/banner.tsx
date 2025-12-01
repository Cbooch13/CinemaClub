import React, { useState, useRef, useEffect, type RefObject, use } from "react"; 
import { PlayIcon } from "@heroicons/react/16/solid";

export function Banner() {
    const videoRef = useRef<HTMLVideoElement>(null);
    const trailerRef = useRef<HTMLVideoElement>(null);
    const [playingTrailer, setPlayingTrailer] = useState(false);

    function handleCloseTrailer() {
        console.log("Closing trailer");
        setPlayingTrailer(false);
    }

    //TODO: Implement watch trailer later
    function handleClick() {
        console.log("Trailer button clicked");
        console.log("Playing trailer:", playingTrailer);
        if (playingTrailer) {
            return;
        }

        setPlayingTrailer(true);  

        // const vid = trailerRef.current!;
        // if (!vid) {
        //     console.error("Trailer video element not found");
        //     return;
        // }

        
        // if (vid.requestFullscreen) {
        //     vid.requestFullscreen();
        // }

        // // vid.autoplay = true;
        // vid.controls = true;
        // vid.muted = false;
        // vid.play();


    }
    useEffect(() => {
        if (playingTrailer && trailerRef.current) {
            const vid = trailerRef.current;
            vid.controls = true;
            vid.muted = false;
            vid.play();
            vid.onfullscreenchange = () => {
                if (!document.fullscreenElement) {
                    handleCloseTrailer();
                }
            };
            // Optional: request fullscreen
            if (vid.requestFullscreen) {
                vid.requestFullscreen();
            }
        }
    }, [playingTrailer]);

    return (
        <div className="relative w-full flex flex-col items-center text-center">
            <Video videoRef={videoRef} />
            <h1 className="absolute inset-0 pt-[15%] animate-fade-in text-9xl">Absolute Cinema.</h1>
            <button
                className="absolute bottom-1/5 py-2 px-4 bg-red-400 rounded hover:bg-red-500 text-2xl"
                onClick={handleClick}
            >
                <PlayIcon className="inline-block w-6 mr-2" />
                Watch Trailer  
            </button>
            {playingTrailer && (
                <video 
                ref={trailerRef}
                >
                    <source src="../../videos/CINEMA.mp4" type="video/mp4" />
                </video>
            )}
        </div>
    );
}


//Darkened video component with gradient overlay
function Video({ videoRef }: { videoRef: RefObject<HTMLVideoElement | null> }) {
    return (
        <>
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
                     background: "linear-gradient(to bottom, transparent, #1e1c1d 70%)",
                 }}
            />
        </>
    );
}