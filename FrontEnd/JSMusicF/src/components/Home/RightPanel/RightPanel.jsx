
import { useEffect, useState } from "react";
import api from "../../../services/api";
import "./RightPanel.css";

function RightPanel() {
    const [releases, setReleases] = useState([]);
    const [favorites, setFavorites] = useState([]);

    const [mostrarTodasCurtidas, setMostrarTodasCurtidas] = useState(false);

    const LIMITE_LANCAMENTOS = 4;
    const LIMITE_CURTIDAS = 5;
    const MAX_MUSICAS = 10;

    // Carregar lançamentos
    async function carregarLancamentos() {
        try {
            const resposta = await api.get("/Musica");

            const recentes = [...resposta.data]
                .sort((a, b) => b.idMusica - a.idMusica)
                .slice(0, LIMITE_LANCAMENTOS);

            setReleases(recentes);
        } catch (error) {
            console.error("Erro ao carregar lançamentos:", error);
        }
    }

    // Carregar músicas curtidas
    async function carregarCurtidas() {
        try {
            const resposta = await api.get("/Playlist/curtidas");

            setFavorites(resposta.data);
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

    // Renderizar lista de músicas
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

    // Curtidas: máximo de 10 músicas
    const curtidasVisiveis = mostrarTodasCurtidas
        ? favorites.slice(0, MAX_MUSICAS)
        : favorites.slice(0, LIMITE_CURTIDAS);

    return (
        <aside className="right-panel">

            {/* LANÇAMENTOS */}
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

            {/* CURTIDAS */}
            <section className="right-section">

                <h3>♡ Curtidas Recentemente</h3>

                {favorites.length > 0 ? (
                    <>
                        {renderMusicList(curtidasVisiveis)}

                        {favorites.length > LIMITE_CURTIDAS && (
                            <button
                                className={`right-show-more ${
                                    mostrarTodasCurtidas ? "expanded" : ""
                                }`}
                                onClick={() =>
                                    setMostrarTodasCurtidas(!mostrarTodasCurtidas)
                                }
                            >
                                <span className="right-show-more-text">
                                    {mostrarTodasCurtidas
                                        ? "Mostrar menos"
                                        : "Ver todas as curtidas"
                                    }
                                </span>

                                <span className="right-show-more-icon">
                                    <span className="right-show-more-arrow">
                                        ↓
                                    </span>
                                </span>
                            </button>
                        )}
                    </>
                ) : (
                    <p className="right-empty">
                        Suas músicas curtidas aparecerão aqui.
                    </p>
                )}

            </section>

        </aside>
    );
}

export default RightPanel;
