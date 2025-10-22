import React, { useRef, useEffect, useState } from 'react';

// YouTube Video IDs for different long-play music mixes
const MUSIC_TRACKS: Record<string, string> = {
  Calm: '4xDzrJKXOOY',      // 3 Hour Relaxing Guitar Music
  Upbeat: 'a51B3Y_t_S0',    // Happy & Upbeat Lofi Mix
  Romantic: 'HSOtku1j600',  // Beautiful Romantic Piano Music
};

// TypeScript declaration for the YouTube IFrame API
declare global {
  interface Window {
    onYouTubeIframeAPIReady?: () => void;
    YT?: any;
  }
}

interface MusicPlayerProps {
  musicType: string;
  isPlaying: boolean;
}

const PlayIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347c.75.412.75 1.558 0 1.97l-11.54 6.347c-.75.412-1.667-.13-1.667-.986V5.653Z" />
    </svg>
);

const PauseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25v13.5m-6-13.5v13.5" />
    </svg>
);

const MusicPlayer: React.FC<MusicPlayerProps> = ({ musicType, isPlaying }) => {
  const playerRef = useRef<any>(null);
  const [isApiReady, setIsApiReady] = useState(!!window.YT?.Player);
  const [playbackState, setPlaybackState] = useState<'playing' | 'paused' | 'unstarted'>(isPlaying ? 'unstarted' : 'paused');

  // Load the YouTube IFrame API script
  useEffect(() => {
    if (window.YT?.Player) {
      setIsApiReady(true);
      return;
    }
    const tag = document.createElement('script');
    tag.src = "https://www.youtube.com/iframe_api";
    const firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
    window.onYouTubeIframeAPIReady = () => setIsApiReady(true);

    return () => {
        window.onYouTubeIframeAPIReady = undefined;
    };
  }, []);

  // Effect for creating, changing, and destroying the player based on musicType
  useEffect(() => {
    // Destroy any existing player when the music type changes.
    if (playerRef.current && typeof playerRef.current.destroy === 'function') {
        playerRef.current.destroy();
        playerRef.current = null;
    }
    
    const videoId = MUSIC_TRACKS[musicType];
    if (isApiReady && musicType !== 'None' && videoId) {
        playerRef.current = new window.YT.Player('youtube-player-container', {
            height: '0',
            width: '0',
            videoId: videoId,
            playerVars: { autoplay: 0, controls: 0, loop: 1, playlist: videoId },
            events: {
              'onReady': (event: any) => {
                event.target.setVolume(30);
                if (isPlaying) {
                    event.target.playVideo();
                }
              },
              'onStateChange': (event: any) => {
                if (event.data === window.YT.PlayerState.PLAYING) setPlaybackState('playing');
                else if (event.data === window.YT.PlayerState.PAUSED) setPlaybackState('paused');
              },
            },
        });
    }

    // Cleanup function on unmount
    return () => {
        if (playerRef.current && typeof playerRef.current.destroy === 'function') {
            playerRef.current.destroy();
            playerRef.current = null;
        }
    };
  }, [isApiReady, musicType]);

  // Effect for controlling play/pause state based on the isPlaying prop
  useEffect(() => {
      const player = playerRef.current;
      if (player && typeof player.getPlayerState === 'function') {
        if (isPlaying) {
          player.playVideo();
        } else {
          player.pauseVideo();
        }
      }
  }, [isPlaying]);

  const handleTogglePlay = () => {
    const player = playerRef.current;
    if (!player) return;

    if (playbackState === 'playing') {
      player.pauseVideo();
    } else {
      player.playVideo();
    }
  };

  if (musicType === 'None' || !isPlaying) return null;

  return (
    <>
      <div id="youtube-player-container" className="absolute -top-full -left-full w-0 h-0"></div>
      <div className="fixed bottom-4 right-4 z-20">
        <button 
          onClick={handleTogglePlay}
          className="bg-gray-900 bg-opacity-70 backdrop-blur-md text-white p-3 rounded-full shadow-lg border border-gray-700 hover:bg-opacity-90 transition"
          aria-label={playbackState === 'playing' ? 'Pause Music' : 'Play Music'}
        >
          {playbackState === 'playing' ? <PauseIcon /> : <PlayIcon />}
        </button>
      </div>
    </>
  );
};

export default MusicPlayer;