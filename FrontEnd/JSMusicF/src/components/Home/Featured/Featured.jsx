
import "./Featured.css";

function Featured() {
    return (
        <section className="featured-container">

            {/* Música em destaque */}
            <div className="featured-main">

                <div className="featured-info">
                    <span className="featured-label">Trending</span>

                    <h2>Single Soon</h2>

                    <p>Selena Gomez</p>

                    <div className="featured-actions">
                        <button className="featured-play">
                            ▶ Play Now
                        </button>

                        <button className="featured-favorite">
                            ♡
                        </button>
                    </div>
                </div>

                <div className="featured-cover">
                    <div className="cover-placeholder">
                        ♫
                    </div>
                </div>

            </div>

            {/* Playlist do dia */}
            <div className="featured-playlist">

                <div className="playlist-info">
                    <span>42 tracks | 3h 42m</span>

                    <h2>Playlist of the day</h2>

                    <p>Based on your recent activity</p>
                </div>

                <div className="playlist-cover">
                    <div className="cover-placeholder">
                        ♫
                    </div>
                </div>

            </div>

        </section>
    );
}

export default Featured;
