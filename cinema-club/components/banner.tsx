'use client'

import { useRef, useEffect, useState } from 'react'
import { PlayIcon, XMarkIcon } from '@heroicons/react/16/solid'


// a short clip meant to autoplay in the background
const TRAILER_LOOP_URL = process.env.NEXT_PUBLIC_TRAILER_LOOP_URL
// full trailer video
const TRAILER_FULL_URL = process.env.NEXT_PUBLIC_TRAILER_FULL_URL


export function Banner() {
  const fullVideoRef = useRef<HTMLVideoElement>(null)
  const [playingTrailer, setPlayingTrailer] = useState(false)

  //Handles closing trailer and pauses video
  function handleCloseTrailer() {
    console.log('Closing full trailer');
    setPlayingTrailer(false)
  }

  //Handles opening trailer and starts playing
  function handleWatchTrailer() {
    console.log('Watching full trailer');
    //If trailer doesnt exist
    if (!TRAILER_FULL_URL) return
    setPlayingTrailer(true)
  }

  

  return (
    <section className="relative w-full overflow-hidden">
        <Video pauseLoop={playingTrailer}/>
        <HeroContent onWatchTrailer={handleWatchTrailer} canPlay={!!TRAILER_FULL_URL} />
        {playingTrailer && TRAILER_FULL_URL && (
            <TrailerModal src={TRAILER_FULL_URL} onClose={handleCloseTrailer} />
        )}
    </section>
  )
}

//Darkened video component with gradient overlay
function Video({ pauseLoop } : { pauseLoop: boolean }) {
    const loopRef = useRef<HTMLVideoElement>(null)

    // Pause the loop while the full trailer is open, resume it when closed —
    // no point decoding a background video that's fully covered anyway.
    useEffect(() => {
        const vid = loopRef.current
        if (!vid) return
        if (pauseLoop) {
            vid.pause()
        } else {
            vid.play().catch(() => {
                // best effort — nothing to do if this is blocked
            })
        }
    }, [pauseLoop])
 
    // Browsers sometimes pause a backgrounded/off-screen video and don't
    // resume it on their own. It's muted, so calling .play() here isn't
    // blocked by autoplay policy — that restriction only applies to unmuted
    // playback.
    useEffect(() => {
        function resumeIfPaused() {
        const vid = loopRef.current
        if (document.visibilityState === 'visible' && vid?.paused) {
            vid.play().catch(() => {
            // best effort — if something else is blocking it, leave it paused
            })
        }
        }
    
        document.addEventListener('visibilitychange', resumeIfPaused)
        return () => document.removeEventListener('visibilitychange', resumeIfPaused)
    }, [])

    return (
        <>
            {TRAILER_LOOP_URL ? (
                <video
                autoPlay
                loop
                muted
                playsInline
                disablePictureInPicture
                ref={loopRef}
                className="h-[70vh] w-full object-cover"
                >
                <source src={TRAILER_LOOP_URL} type="video/mp4" />
                </video>
            ) : (
                <div className="h-[70vh] w-full bg-surface" />
            )}
            {/* gradient overlay for the video */}
            <div className="pointer-events-none absolute inset-0 bg-black opacity-30" />
            <div className="pointer-events-none absolute bottom-0 w-full h-full"
                 style={{
                     background: "linear-gradient(to bottom, transparent, var(--color-ground) 80%)",
                 }}
            />
        </>
    );
}

// Heading and watch trailer button layered on top of video
function HeroContent({ onWatchTrailer, canPlay}: 
    { onWatchTrailer: () => void; canPlay: boolean }) {
        return (
            <>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-4 text-center">
                <h1 className="font-sans text-5xl font-extrabold uppercase tracking-[.05em] text-bone sm:text-7xl">
                    <span className="animate-curtain">Absolute Cinema</span>
                    <span className="period-drop inline-block animate-period-drop">.</span>
                </h1>
            </div>
            <div className="absolute left-1/2 top-[87.5%] -translate-x-1/2 -translate-y-1/2 px-4">
                <button
                    onClick={onWatchTrailer}
                    disabled={!canPlay}
                    className="inline-flex items-center gap-2 rounded-[3px] bg-accent 
                    px-6 py-3 font-sans text-sm font-bold uppercase tracking-[.1em] 
                    text-bone transition-colors hover:bg-accent-hover 
                    disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <PlayIcon className="h-4 w-4" />
                    Watch Trailer
                </button>
            </div>
            </>
        );
}

// Lightbox-style trailer playback — not forced fullscreen. The native
// <video controls> toolbar already has its own fullscreen button, so the
// viewer chooses fullscreen or not instead of us deciding for them.
function TrailerModal({ src, onClose }: { src: string; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ground-deep/95"
      onClick={onClose}
    >
      <video
        src={src}
        controls
        autoPlay
        className="max-h-[70vh] max-w-[70vw]"
        onClick={(e) => e.stopPropagation()}
        onEnded={onClose}
      />
      <button
        onClick={onClose}
        aria-label="Close trailer"
        className="absolute right-6 top-6 font-sans text-sm font-bold uppercase tracking-[.1em] text-bone transition-colors hover:text-accent"
      >
        <XMarkIcon className="h-6 w-6" />
      </button>
    </div>
  )
}