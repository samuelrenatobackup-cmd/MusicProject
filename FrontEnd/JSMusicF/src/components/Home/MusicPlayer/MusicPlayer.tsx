
import { useState } from "react";
import "./MusicPlayer.css";

function MusicPlayer() {
    const [playing, setPlaying] = useState(false);
    const [liked, setLiked] = useState(false);

    return (
        <footer className="music-player">

            {/* Informações da música */}
            <div className="player-song">

                <div className="player-cover">
                    ♫
                </div>

                <div className="player-song-info">
                    <span>My Love Mine All Mine</span>
                    <small>Mitski</small>
                </div>

            </div>

            {/* Controles */}
            <div className="player-controls">

                <div className="player-buttons">

                    <button>◀|</button>

                    <button
                        className="play-button"
                        onClick={() => setPlaying(!playing)}
                    >
                        {playing ? "Ⅱ" : "▶"}
                    </button>

                    <button>|▶</button>

                    <button
                        className={liked ? "liked" : ""}
                        onClick={() => setLiked(!liked)}
                    >
                        ♥
                    </button>

                </div>

                <div className="player-progress">

                    <span>1:55</span>

                    <input
                        type="range"
                        min="0"
                        max="100"
                        defaultValue="60"
                    />

                    <span>3:47</span>

                </div>

            </div>

            {/* Volume */}
            <div className="player-volume">

                <span>◖))</span>

                <input
                    type="range"
                    min="0"
                    max="100"
                    defaultValue="75"
                />

            </div>

        </footer>
    );
}

export default MusicPlayer;
