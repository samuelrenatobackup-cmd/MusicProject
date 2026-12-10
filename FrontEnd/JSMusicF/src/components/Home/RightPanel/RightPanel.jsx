
import { useEffect, useState } from "react";
import api from "../../../services/api";
import "./RightPanel.css";

function RightPanel() {
    const [releases, setReleases] = useState([]);
    const [favorites, setFavorites] = useState([]);

    // Carregar as 4 músicas adicionadas mais recentemente
    async function carregarLancamentos() {
        try {
            const resposta = await api.get("/Musica");

            const recentes = [...resposta.data]
                .sort((a, b) => b.idMusica - a.idMusica)
                .slice(0, 4);

            setReleases(recentes);
        } catch (error) {
            console.error("Erro ao carregar lançamentos:", error);
        }
    }

    // Carregar músicas curtidas
    async function carregarCurtidas() {
        try {
            const resposta = await api.get("/Playlist/curtidas");

            setFavorites(resposta.data.slice(0, 5));
        } catch (error) {
            console.error("Erro ao carregar músicas curtidas:", error);
            setFavorites([]);
        }
    }

    useEffect(() => {
        carregarLancamentos();
        carregarCurtidas();

        const atualizarCurtidas = () => {
            carregarCurtidas();
        };

        window.addEventListener(
            "curtidas-atualizadas",
            atualizarCurtidas
        );

        return () => {
            window.removeEventListener(
                "curtidas-atualizadas",
                atualizarCurtidas
            );
        };
    }, []);

    const renderMusicList = (musics) => (
        <div className="right-music-list">
            {musics.map((music) => (
                <div
                    className="right-music-item"
                    key={music.idMusica || music.id}
                >
                    <div className="right-music-cover">
                        {music.urlImagem ? (
                            <img
                                src={music.urlImagem}
                                alt={music.nome || music.name}
                            />
                        ) : (
                            <span>♫</span>
                        )}
                    </div>

                    <div className="right-music-info">
                        <span>
                            {music.nome || music.name}
                        </span>

                        <small>
                            {Array.isArray(music.artistas)
                                ? music.artistas.join(", ")
                                : music.artistas ||
                                  music.artista ||
                                  music.artist ||
                                  "Artista desconhecido"}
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
                    : (
                        <p className="right-empty">
                            Nenhuma música nova.
                        </p>
                    )
                }
            </section>

            <section className="right-section">
                <h3>♡ Curtidas Recentemente</h3>

                {favorites.length > 0
                    ? renderMusicList(favorites)
                    : (
                        <p className="right-empty">
                            Suas músicas curtidas aparecerão aqui.
                        </p>
                    )
                }
            </section>

        </aside>
    );
}

export default RightPanel;
