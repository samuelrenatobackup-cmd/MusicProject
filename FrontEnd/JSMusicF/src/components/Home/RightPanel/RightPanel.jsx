
import "./RightPanel.css";

function RightPanel({ releases = [], favorites = [] }) {

    const renderMusicList = (musics) => (
        <div className="right-music-list">
            {musics.map((music) => (
                <div className="right-music-item" key={music.idMusica || music.id}>

                    <div className="right-music-cover">
                        {music.urlImagem ? (
                            <img src={music.urlImagem} alt={music.nome || music.name} />
                        ) : (
                            <span>♫</span>
                        )}
                    </div>

                    <div className="right-music-info">
                        <span>{music.nome || music.name}</span>
                        <small>
                            {music.artista || music.artist || "Artista desconhecido"}
                        </small>
                    </div>

                </div>
            ))}
        </div>
    );

    return (
        <aside className="right-panel">

            <section className="right-section">
                <h3>New Releases</h3>
                {releases.length > 0
                    ? renderMusicList(releases)
                    : <p className="right-empty">Nenhuma música nova.</p>
                }
            </section>

            <section className="right-section">
                <h3>♡ Curtidas Recentemente</h3>
                {favorites.length > 0
                    ? renderMusicList(favorites)
                    : <p className="right-empty">Suas músicas curtidas aparecerão aqui.</p>
                }
            </section>

        </aside>
    );
}

export default RightPanel;
