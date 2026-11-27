
import "./RightPanel.css";

const releases = [
    { id: 1, name: "Cruel Summer", artist: "Taylor Swift", color: "#B94E91" },
    { id: 2, name: "Paint The Town Red", artist: "Doja Cat", color: "#A52B38" },
    { id: 3, name: "Not Like Us", artist: "Kendrick Lamar", color: "#376C9A" },
    { id: 4, name: "Espresso", artist: "Sabrina Carpenter", color: "#C68A53" },
    { id: 5, name: "Flight FM", artist: "Joy Orbison", color: "#76644A" }
];

const favorites = [
    { id: 1, name: "Girl, So Confusing", artist: "Charli XCX feat. Lorde", color: "#44444C" },
    { id: 2, name: "Greedy", artist: "Tate McRae", color: "#A85E83" },
    { id: 3, name: "Nasty", artist: "Tinashe", color: "#553A80" }
];

const history = [
    { id: 1, name: "Water", artist: "Tyla", color: "#368DAB" },
    { id: 2, name: "She's Leaving You", artist: "MJ Lenderman", color: "#A64A38" },
    { id: 3, name: "Single Soon", artist: "Selena Gomez", color: "#A83286" },
    { id: 4, name: "I Remember Everything", artist: "Zach Bryan", color: "#664D42" }
];

function RightPanel() {

    const renderMusicList = (musics) => (
        <div className="right-music-list">
            {musics.map((music) => (
                <div className="right-music-item" key={music.id}>

                    <div
                        className="right-music-cover"
                        style={{ backgroundColor: music.color }}
                    >
                        ♫
                    </div>

                    <div className="right-music-info">
                        <span>{music.name}</span>
                        <small>{music.artist}</small>
                    </div>

                </div>
            ))}
        </div>
    );

    return (
        <aside className="right-panel">

            <section className="right-section">
                <h3>New Releases</h3>
                {renderMusicList(releases)}
            </section>

            <section className="right-section">
                <h3>345 Likes</h3>
                {renderMusicList(favorites)}
            </section>

            <section className="right-section">
                <h3>Listening History</h3>
                {renderMusicList(history)}
            </section>

        </aside>
    );
}

export default RightPanel;
