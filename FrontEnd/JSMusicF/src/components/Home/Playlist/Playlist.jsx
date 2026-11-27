
import { useState } from "react";
import "./Playlist.css";

const playlists = [
    {
        id: 1,
        name: "Echoes of the Moment",
        tracks: "35 tracks | 2h 15m",
        date: "27 Apr, 24",
        color: "#853CBB"
    },
    {
        id: 2,
        name: "Rhythm & Glow",
        tracks: "23 tracks | 1h 15m",
        date: "13 Apr, 24",
        color: "#E83E91"
    },
    {
        id: 3,
        name: "Melodic Escape",
        tracks: "28 tracks | 1h 45m",
        date: "10 May, 24",
        color: "#3D7E9D"
    },
    {
        id: 4,
        name: "Pulse & Drive",
        tracks: "15 tracks | 0h 45m",
        date: "03 Jan, 24",
        color: "#A83E3E"
    }
];

function Playlist() {
    const [activeTab, setActiveTab] = useState("Playlists");

    const tabs = ["Playlists", "Artists", "Albums", "Streams"];

    return (
        <section className="playlist-section">

            <div className="playlist-tabs">
                {tabs.map((tab) => (
                    <button
                        key={tab}
                        className={
                            activeTab === tab
                                ? "playlist-tab active"
                                : "playlist-tab"
                        }
                        onClick={() => setActiveTab(tab)}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            <div className="playlist-list">

                {playlists.map((playlist) => (
                    <div className="playlist-row" key={playlist.id}>

                        <div
                            className="playlist-thumbnail"
                            style={{ backgroundColor: playlist.color }}
                        >
                            <span>♫</span>
                        </div>

                        <div className="playlist-details">
                            <span className="playlist-name">
                                {playlist.name}
                            </span>

                            <span className="playlist-tracks">
                                {playlist.tracks}
                            </span>
                        </div>

                        <span className="playlist-date">
                            {playlist.date}
                        </span>

                        <button className="playlist-play">
                            ▶
                        </button>

                        <button className="playlist-options">
                            ⋮
                        </button>

                    </div>
                ))}

            </div>

        </section>
    );
}

export default Playlist;
