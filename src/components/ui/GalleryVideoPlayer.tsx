"use client";

import { useCallback, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { MediaSpinner } from "@/components/ui/MediaSpinner";

interface GalleryVideoPlayerProps {
  src: string;
  title: string;
}

export function GalleryVideoPlayer({ src, title }: GalleryVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      void video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, []);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = !video.muted;
    setIsMuted(video.muted);
  }, []);

  const handleSeek = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;

    const nextTime = Number(event.target.value);
    video.currentTime = nextTime;
    setCurrentTime(nextTime);
  }, []);

  const progress = duration > 0 ? Math.min((currentTime / duration) * 100, 100) : 0;

  return (
    <div className="relative flex h-full w-full items-center justify-center bg-[#111111]">
      <video
        ref={videoRef}
        src={src}
        autoPlay
        muted
        playsInline
        preload="metadata"
        onClick={togglePlay}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        onWaiting={() => setIsLoading(true)}
        onPlaying={() => setIsLoading(false)}
        onCanPlay={() => setIsLoading(false)}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => {
          const nextDuration = event.currentTarget.duration;
          setDuration(Number.isFinite(nextDuration) ? nextDuration : 0);
          setCurrentTime(event.currentTarget.currentTime);
          setIsLoading(false);
        }}
        onError={() => setIsLoading(false)}
        onVolumeChange={(event) => setIsMuted(event.currentTarget.muted)}
        className="h-full w-full cursor-pointer object-contain"
      />

      {isLoading && <MediaSpinner label={`Loading ${title}`} />}

      <div
        className="absolute inset-x-0 bottom-0 z-20 flex items-center gap-3 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3 pb-3 pt-10 sm:px-5 sm:pb-4"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? `Pause ${title}` : `Play ${title}`}
          className="flex h-8 w-8 shrink-0 items-center justify-center text-white/85 transition-colors hover:text-white sm:h-9 sm:w-9"
        >
          {isPlaying ? (
            <Pause size={16} fill="currentColor" />
          ) : (
            <Play size={16} fill="currentColor" className="ml-0.5" />
          )}
        </button>

        <div className="relative flex h-5 flex-1 items-center">
          <div className="h-0.5 w-full overflow-hidden rounded-full bg-white/25">
            <div
              className="h-full rounded-full bg-[#F4C401] transition-[width] duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.05}
            value={Math.min(currentTime, duration || 0)}
            onChange={handleSeek}
            aria-label={`Seek ${title}`}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </div>

        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? `Unmute ${title}` : `Mute ${title}`}
          className="flex h-8 w-8 shrink-0 items-center justify-center text-white/75 transition-colors hover:text-white sm:h-9 sm:w-9"
        >
          {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
      </div>
    </div>
  );
}
