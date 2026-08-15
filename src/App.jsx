import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";

const songs = [
  {
    id: 1,
    title: "Kesariya Balam",
    artist: "Mame Khan",
    src: "/audio/kesariya-balam.mp3",
    artwork: "/album-art/kesariya-balam.jpg",
  },
  {
    id: 2,
    title: "Boli Pyari Lage",
    artist: "Kheta Khan, Kailash Langid",
    src: "/audio/boli-pyari-lage.mp3",
    artwork: "/album-art/boli-pyari-lage.jpg",
  },
  {
    id: 3,
    title: "Ghoomar",
    artist: "Seema Mishra",
    src: "/audio/ghoomar.mp3",
    artwork: "/album-art/ghoomar.jpg",
  },
  {
    id: 4,
    title: "Savariya Parnaye",
    artist: "Divana",
    src: "/audio/savariya-parnaye.mp3",
    artwork: "/album-art/savariya-parnaye.jpg",
  },
  {
    id: 5,
    title: "Panihari",
    artist: "Arun Rao, Maina Rao, Sushila Devi, Suyash",
    src: "/audio/panihari.mp3",
    artwork: "/album-art/panihari.jpg",
  },
  {
    id: 6,
    title: "Chaudhary",
    artist: "Mame Khan, Amit Trivedi, Shellee",
    src: "/audio/chaudhary.mp3",
    artwork: "/album-art/chaudhary.jpg",
  },
  {
    id: 7,
    title: "Naina Ra Lobhi",
    artist: "Seema Mishra",
    src: "/audio/naina-ra-lobhi.mp3",
    artwork: "/album-art/naina-ra-lobhi.jpg",
  },
  {
    id: 8,
    title: "Prem Diwani",
    artist: "Jason Singh, The Banwasi Collective",
    src: "/audio/prem-diwani.mp3",
    artwork: "/album-art/prem-diwani.jpg",
  },
  {
    id: 9,
    title: "Padharo Mhare Des Ghoomar",
    artist: "Mame Khan",
    src: "/audio/padharo-mhare-desh-ghoomar.mp3",
    artwork: "/album-art/padharo-mhare-desh-ghoomar.jpg",
  },
  {
    id: 10,
    title: "Sundar Gori",
    artist: "SAZ",
    src: "/audio/sundar-gori.mp3",
    artwork: "/album-art/sundar-gori.jpg",
  },
  {
    id: 11,
    title: "Jalalo Bilalo",
    artist: "Raahein Gharana, Anwar Khan, Husain Khan",
    src: "/audio/jalalo-bilalo.mp3",
    artwork: "/album-art/jalalo-bilalo.jpg",
  },
  {
    id: 12,
    title: "Kadi Aao Ni - Coke Studio Season 8",
    artist: "Mai Dhai, Atif Aslam",
    src: "/audio/kadi-aao-ni.mp3",
    artwork: "/album-art/kadi-aao-ni.jpg",
  },
  {
    id: 13,
    title: "Manado Le Gayo",
    artist: "SAZ",
    src: "/audio/manado-le-gayo.mp3",
    artwork: "/album-art/manado-le-gayo.jpg",
  },
];

const backgrounds = [
  {
    id: "haveli",
    name: "Haveli Lake",
    dayImage: "/backgrounds/haveli-lake.png",
    nightImage: "/backgrounds/haveli-lake-night.png",
  },
];

/*
  Particle positions are generated once so they remain stable
  while React re-renders.
*/
const PARTICLES = Array.from({ length: 70 }, (_, index) => ({
  id: index,
  left: `${Math.random() * 100}%`,
  size: `${(1.1 + Math.random() * 3).toFixed(2)}px`,
  delay: `${(Math.random() * 12).toFixed(2)}s`,
  duration: `${(9 + Math.random() * 16).toFixed(2)}s`,
  opacity: `${(0.22 + Math.random() * 0.45).toFixed(2)}`,
  drift: `${(-28 + Math.random() * 56).toFixed(1)}px`,
  blur: `${(0.2 + Math.random() * 1.2).toFixed(2)}px`,
}));

function App() {
  const audioRef = useRef(null);
  const sleepTimerRef = useRef(null);

  // =========================================================
  // PLAYER STATE
  // =========================================================

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState("off");

  // =========================================================
  // UI STATE
  // =========================================================

  const [showSongs, setShowSongs] = useState(false);
  const [showSleep, setShowSleep] = useState(false);
  const [showBackgrounds, setShowBackgrounds] = useState(false);

  const [darkMode, setDarkMode] = useState("normal");

  const [isFavorite, setIsFavorite] = useState(false);

  const [volume, setVolume] = useState(0.8);

  const [currentBackground, setCurrentBackground] = useState(
    backgrounds[0].dayImage
  );

  const [sleepMinutes, setSleepMinutes] = useState(null);

  // =========================================================
  // CURRENT SONG
  // =========================================================

  const currentSong = songs[currentIndex];

  // =========================================================
  // ACTIVE BACKGROUND
  // =========================================================

  const selectedBackground = useMemo(() => {
    return (
      backgrounds.find(
        (background) =>
          background.dayImage === currentBackground ||
          background.nightImage === currentBackground
      ) || backgrounds[0]
    );
  }, [currentBackground]);

  const activeBackground =
    darkMode === "normal"
      ? selectedBackground.dayImage
      : selectedBackground.nightImage;

  // =========================================================
  // LOAD CURRENT SONG
  // =========================================================

  useEffect(() => {
    const audio = audioRef.current;

    if (!audio) return;

    audio.src = currentSong.src;
    audio.load();

    setCurrentTime(0);
    setDuration(0);

    if (isPlaying) {
      audio.play().catch((error) => {
        console.error("Unable to play audio:", error);
        setIsPlaying(false);
      });
    }
  }, [currentIndex]);

  // =========================================================
  // VOLUME
  // =========================================================

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // =========================================================
  // CLEAN UP SLEEP TIMER
  // =========================================================

  useEffect(() => {
    return () => {
      if (sleepTimerRef.current) {
        clearTimeout(sleepTimerRef.current);
      }
    };
  }, []);

  // =========================================================
  // AUDIO EVENTS
  // =========================================================

  const handleTimeUpdate = () => {
    if (!audioRef.current) return;

    setCurrentTime(audioRef.current.currentTime);
  };

  const handleLoadedMetadata = () => {
    if (!audioRef.current) return;

    setDuration(audioRef.current.duration || 0);
  };

  // =========================================================
  // PLAY / PAUSE
  // =========================================================

  const togglePlay = async () => {
    const audio = audioRef.current;

    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    try {
      await audio.play();
      setIsPlaying(true);
    } catch (error) {
      console.error("Unable to play audio:", error);

      alert(
        "Unable to play this song. Check that the MP3 exists in public/audio/ and that its filename matches App.jsx."
      );
    }
  };

  // =========================================================
  // PLAY SONG FROM PLAYLIST
  // =========================================================

  const playSongAtIndex = async (index) => {
    const audio = audioRef.current;

    if (!audio) return;

    if (index === currentIndex) {
      if (!isPlaying) {
        try {
          await audio.play();
          setIsPlaying(true);
        } catch (error) {
          console.error("Unable to play audio:", error);
        }
      }

      setShowSongs(false);
      return;
    }

    setCurrentIndex(index);
    setIsPlaying(true);
    setShowSongs(false);
  };

  // =========================================================
  // NEXT SONG
  // =========================================================

  const nextSong = () => {
    if (!songs.length) return;

    if (isShuffle) {
      let randomIndex;

      do {
        randomIndex = Math.floor(
          Math.random() * songs.length
        );
      } while (
        songs.length > 1 &&
        randomIndex === currentIndex
      );

      setCurrentIndex(randomIndex);
      return;
    }

    setCurrentIndex(
      currentIndex < songs.length - 1
        ? currentIndex + 1
        : 0
    );
  };

  // =========================================================
  // PREVIOUS SONG
  // =========================================================

  const previousSong = () => {
    if (!songs.length) return;

    if (currentTime > 5 && audioRef.current) {
      audioRef.current.currentTime = 0;
      return;
    }

    setCurrentIndex(
      currentIndex > 0
        ? currentIndex - 1
        : songs.length - 1
    );
  };

  // =========================================================
  // SONG ENDED
  // =========================================================

  const handleSongEnded = () => {
    if (repeatMode === "one") {
      if (!audioRef.current) return;

      audioRef.current.currentTime = 0;

      audioRef.current.play().catch(() => {
        setIsPlaying(false);
      });

      return;
    }

    nextSong();
  };

  // =========================================================
  // REPEAT
  // =========================================================

  const toggleRepeat = () => {
    if (repeatMode === "off") {
      setRepeatMode("all");
    } else if (repeatMode === "all") {
      setRepeatMode("one");
    } else {
      setRepeatMode("off");
    }
  };

  // =========================================================
  // SEEK
  // =========================================================

  const handleSeek = (event) => {
    if (!audioRef.current || !duration) return;

    const rect =
      event.currentTarget.getBoundingClientRect();

    const clickPosition =
      (event.clientX - rect.left) / rect.width;

    audioRef.current.currentTime =
      clickPosition * duration;
  };

  // =========================================================
  // SLEEP TIMER
  // =========================================================

  const startSleepTimer = (minutes) => {
    if (sleepTimerRef.current) {
      clearTimeout(sleepTimerRef.current);
    }

    setSleepMinutes(minutes);

    sleepTimerRef.current = setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.pause();
      }

      setIsPlaying(false);
      setSleepMinutes(null);
      sleepTimerRef.current = null;
    }, minutes * 60 * 1000);

    setShowSleep(false);
  };

  const cancelSleepTimer = () => {
    if (sleepTimerRef.current) {
      clearTimeout(sleepTimerRef.current);
      sleepTimerRef.current = null;
    }

    setSleepMinutes(null);
    setShowSleep(false);
  };

  // =========================================================
  // FORMAT TIME
  // =========================================================

  const formatTime = (seconds) => {
    if (!seconds || Number.isNaN(seconds)) {
      return "00:00";
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${String(minutes).padStart(
      2,
      "0"
    )}:${String(remainingSeconds).padStart(
      2,
      "0"
    )}`;
  };

  // =========================================================
  // DARK MODE
  //
  // NORMAL → DARK → DARKER → DEEP NIGHT → NORMAL
  // =========================================================

  const toggleNightMode = () => {
    setDarkMode((current) => {
      if (current === "normal") return "dark";
      if (current === "dark") return "darker";
      if (current === "darker") return "darkest";

      return "normal";
    });
  };

  // =========================================================
  // FAVORITE
  // =========================================================

  const toggleFavorite = () => {
    setIsFavorite((previous) => !previous);
  };

  // =========================================================
  // SPOTIFY
  // =========================================================

  const openSpotify = () => {
    window.open(
      "https://open.spotify.com/playlist/1uqAmPeoE7kjcgFHDkysNL",
      "_blank",
      "noopener,noreferrer"
    );
  };

  // =========================================================
  // BACKGROUND
  // =========================================================

  const changeBackground = (image) => {
    setCurrentBackground(image);
    setShowBackgrounds(false);
  };

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <main
      className={`hero dark-mode-${darkMode}`}
      style={{
        "--background-image": `url("${activeBackground}")`,
      }}
    >
      {/* =====================================================
          BACKGROUND OVERLAY
      ===================================================== */}

      <div className="hero-overlay" />

      {/* =====================================================
          AMBIENT PARTICLES
      ===================================================== */}

      <div
        className="ambient-particles"
        aria-hidden="true"
      >
        {PARTICLES.map((particle) => (
          <span
            key={particle.id}
            className="particle"
            style={{
              "--particle-left": particle.left,
              "--particle-size": particle.size,
              "--particle-delay": particle.delay,
              "--particle-duration": particle.duration,
              "--particle-opacity": particle.opacity,
              "--particle-drift": particle.drift,
              "--particle-blur": particle.blur,
            }}
          />
        ))}
      </div>

      {/* =====================================================
          AUDIO
      ===================================================== */}

      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleSongEnded}
        preload="metadata"
      />

      {/* =====================================================
          TOP NAVIGATION
      ===================================================== */}

      <header className="topbar">
        <button
          className="icon-button"
          onClick={() => setShowSongs(true)}
          aria-label="Open songs"
          title="Songs"
        >
          ☰
        </button>

        <div className="top-actions">
          <button
            className="nav-button"
            onClick={openSpotify}
            title="Open Rajasthani playlist on Spotify"
          >
            ♫ Spotify
          </button>

          <button
            className={
              darkMode !== "normal"
                ? "icon-button active-control"
                : "icon-button"
            }
            onClick={toggleNightMode}
            aria-label="Change darkness"
            title={
              darkMode === "normal"
                ? "Dark"
                : darkMode === "dark"
                ? "Darker"
                : darkMode === "darker"
                ? "Deep Night"
                : "Return to normal"
            }
          >
            ☾
          </button>

          <button
            className="icon-button"
            onClick={() =>
              setShowBackgrounds(
                (previous) => !previous
              )
            }
            aria-label="Change background"
            title="Change background"
          >
            ◐
          </button>
        </div>
      </header>

      {/* =====================================================
          HERO TITLE
      ===================================================== */}

      <section className="hero-content">
        <div className="ornament">✦</div>

        <h1>Rajasthan</h1>

        <div className="hindi-title">
          राजस्थान
        </div>

        <p className="tagline">
          रेत, रंग और राग
        </p>

        <p className="subtitle">
          RAJASTHANI FOLK
          <span>•</span>
          CONTEMPORARY
        </p>
      </section>

      {/* =====================================================
          MUSIC PLAYER
      ===================================================== */}

      <section className="music-player">
        {/* Track information */}

        <div className="track-info">
          <img
            className="album-placeholder"
            src={currentSong.artwork}
            alt={currentSong.title}
          />

          <div>
            <h2>{currentSong.title}</h2>
            <p>{currentSong.artist}</p>
          </div>
        </div>

        {/* Progress */}

        <div className="progress-area">
          <div
            className="progress-bar"
            onClick={handleSeek}
            role="slider"
            aria-label="Song progress"
            tabIndex={0}
          >
            <div
              className="progress-fill"
              style={{
                width:
                  duration > 0
                    ? `${(currentTime / duration) * 100}%`
                    : "0%",
              }}
            />
          </div>

          <div className="time">
            <span>
              {formatTime(currentTime)}
            </span>

            <span>
              {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* Main controls */}

        <div className="player-controls">
          <button
            className={
              isShuffle
                ? "active-control"
                : ""
            }
            onClick={() =>
              setIsShuffle(
                (previous) => !previous
              )
            }
            title="Shuffle"
          >
            🔀
          </button>

          <button
            onClick={previousSong}
            title="Previous"
          >
            ◀
          </button>

          <button
            className="play-button"
            onClick={togglePlay}
            title={
              isPlaying
                ? "Pause"
                : "Play"
            }
          >
            {isPlaying ? "Ⅱ" : "▶"}
          </button>

          <button
            onClick={nextSong}
            title="Next"
          >
            ▶
          </button>

          <button
            className={
              repeatMode !== "off"
                ? "active-control"
                : ""
            }
            onClick={toggleRepeat}
            title={
              repeatMode === "one"
                ? "Repeat song"
                : repeatMode === "all"
                ? "Repeat playlist"
                : "Repeat off"
            }
          >
            {repeatMode === "one"
              ? "🔂"
              : "🔁"}
          </button>
        </div>

        {/* Secondary controls */}

        <div className="secondary-controls">
          <button
            onClick={() => setShowSongs(true)}
          >
            ☰ Songs
          </button>

          <button
            onClick={() => setShowSleep(true)}
            className={
              sleepMinutes
                ? "active-control"
                : ""
            }
          >
            ◷{" "}
            {sleepMinutes
              ? `${sleepMinutes}m`
              : "Sleep"}
          </button>

          <button
            className={
              darkMode !== "normal"
                ? "active-control"
                : ""
            }
            onClick={toggleNightMode}
          >
            {darkMode === "normal"
              ? "☾ Night"
              : darkMode === "dark"
              ? "☾ Dark"
              : darkMode === "darker"
              ? "☾ Darker"
              : "☾ Deep Night"}
          </button>

          <label className="volume-control">
            <span aria-hidden="true">
              🔊
            </span>

            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(event) =>
                setVolume(
                  Number(event.target.value)
                )
              }
              aria-label="Volume"
            />
          </label>

          <button
            className={
              isFavorite
                ? "favorite active-control"
                : "favorite"
            }
            onClick={toggleFavorite}
            title="Favorite"
            aria-label="Favorite"
          >
            {isFavorite ? "♥" : "♡"}
          </button>
        </div>
      </section>

      {/* =====================================================
          SONG DRAWER
      ===================================================== */}

      {showSongs && (
        <>
          <div
            className="drawer-backdrop"
            onClick={() => setShowSongs(false)}
          />

          <aside className="songs-drawer">
            <div className="drawer-header">
              <div>
                <span>
                  FOLK OF THE THAR 💛
                </span>

                <h2>
                  Your Playlist
                </h2>
              </div>

              <button
                onClick={() =>
                  setShowSongs(false)
                }
                aria-label="Close playlist"
              >
                ×
              </button>
            </div>

            <div className="song-count">
              {songs.length} SONGS
            </div>

            <div className="song-list">
              {songs.map(
                (song, index) => (
                  <button
                    key={song.id}
                    className={`song-item ${
                      index === currentIndex
                        ? "selected-song"
                        : ""
                    }`}
                    onClick={() =>
                      playSongAtIndex(index)
                    }
                  >
                    <img
                      src={song.artwork}
                      alt=""
                    />

                    <div>
                      <strong>
                        {String(
                          index + 1
                        ).padStart(2, "0")}
                      </strong>

                      <span>
                        {song.title}
                      </span>

                      <small>
                        {song.artist}
                      </small>
                    </div>

                    <span>
                      {index === currentIndex &&
                      isPlaying
                        ? "Ⅱ"
                        : "▶"}
                    </span>
                  </button>
                )
              )}
            </div>
          </aside>
        </>
      )}

      {/* =====================================================
          SLEEP TIMER
      ===================================================== */}

      {showSleep && (
        <div className="floating-panel sleep-panel">
          <button
            className="panel-close"
            onClick={() =>
              setShowSleep(false)
            }
            aria-label="Close sleep timer"
          >
            ×
          </button>

          <span>SLEEP TIMER</span>

          <h3>
            Turn off music after
          </h3>

          <button
            onClick={() =>
              startSleepTimer(15)
            }
          >
            15 minutes
          </button>

          <button
            onClick={() =>
              startSleepTimer(30)
            }
          >
            30 minutes
          </button>

          <button
            onClick={() =>
              startSleepTimer(45)
            }
          >
            45 minutes
          </button>

          <button
            onClick={() =>
              startSleepTimer(60)
            }
          >
            60 minutes
          </button>

          {sleepMinutes && (
            <button
              className="cancel-button"
              onClick={cancelSleepTimer}
            >
              Cancel current timer
            </button>
          )}
        </div>
      )}

      {/* =====================================================
          BACKGROUND SELECTOR
      ===================================================== */}

      {showBackgrounds && (
        <div className="floating-panel background-panel">
          <button
            className="panel-close"
            onClick={() =>
              setShowBackgrounds(false)
            }
            aria-label="Close backgrounds"
          >
            ×
          </button>

          <span>BACKGROUND</span>

          <h3>
            Choose your atmosphere
          </h3>

          {backgrounds.map(
            (background) => (
              <button
                key={background.id}
                className="background-option"
                onClick={() =>
                  changeBackground(
                    background.dayImage
                  )
                }
              >
                <img
                  src={background.dayImage}
                  alt=""
                />

                <span>
                  {background.name}
                </span>
              </button>
            )
          )}

          <p className="coming-soon">
            More Rajasthan scenes
            coming soon.
          </p>
        </div>
      )}
    </main>
  );
}

export default App;