
import { useEffect, useRef, useState } from "react";
import api from "../../../services/api";
import "./RightPanel.css";

function RightPanel() {
    const [releases, setReleases] = useState([]);
    const [favorites, setFavorites] = useState([]);
    const [mostrarTodasCurtidas, setMostrarTodasCurtidas] = useState(false);

    const favoritesRef = useRef(null);

    const [podeSubir, setPodeSubir] = useState(false);
    const [podeDescer, setPodeDescer] = useState(false);

    const LIMITE_LANCAMENTOS = 4;
    const LIMITE_CURTIDAS = 5;
    const MAX_MUSICAS = 10;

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

        const atualizarCurtidas = () => carregarCurtidas();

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

    // Atualizar estado das setas conforme a posição da lista
    function atualizarSetas() {
        const lista = favoritesRef.current;

        if (!lista) return;

        setPodeSubir(lista.scrollTop > 5);

        setPodeDescer(
            lista.scrollTop + lista.clientHeight < lista.scrollHeight - 5
        );
    }

    // Navegar pela lista de curtidas
    function navegarCurtidas(direcao) {
        const lista = favoritesRef.current;

        if (!lista) return;

        lista.scrollBy({
            top: direcao * 180,
            behavior: "smooth"
        });
    }

    // Mostrar ou esconder todas as curtidas
    function alternarCurtidas() {
        if (mostrarTodasCurtidas) {
            if (favoritesRef.current) {
                favoritesRef.current.scrollTo({
                    top: 0,
                    behavior: "smooth"
                });
            }

            setMostrarTodasCurtidas(false);
        } else {
            setMostrarTodasCurtidas(true);
        }
    }

    useEffect(() => {
        if (mostrarTodasCurtidas) {
            requestAnimationFrame(atualizarSetas);
        } else {
            setPodeSubir(false);
            setPodeDescer(false);
        }
    }, [mostrarTodasCurtidas, favorites]);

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

    const curtidasVisiveis = mostrarTodasCurtidas
        ? favorites.slice(0, MAX_MUSICAS)
        : favorites.slice(0, LIMITE_CURTIDAS);

    return (
        <aside className="right-panel">

            {/* LANÇAMENTOS */}
            <section className="right-section right-releases">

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
            <section className="right-section right-favorites">

                <h3>♡ Curtidas Recentemente</h3>

                {favorites.length > 0 ? (
                    <>
                        <div
                            className={`right-favorites-viewport ${
                                mostrarTodasCurtidas ? "expanded" : ""
                            }`}
                            ref={favoritesRef}
                            onScroll={atualizarSetas}
                        >
                            {renderMusicList(curtidasVisiveis)}
                        </div>

                        {favorites.length > LIMITE_CURTIDAS && (
                            <div className="right-favorites-controls">

                                {!mostrarTodasCurtidas ? (
                                    <button
                                        className="right-show-more"
                                        onClick={alternarCurtidas}
                                    >
                                        <span className="right-show-more-text">
                                            Ver todas as curtidas
                                        </span>

                                        <span className="right-show-more-icon">
                                            ↓
                                        </span>
                                    </button>
                                ) : (
                                    <div className="right-navigation">

                                        <button
                                            className="right-navigation-button"
                                            onClick={() => navegarCurtidas(-1)}
                                            disabled={!podeSubir}
                                            title="Subir músicas"
                                        >
                                            ↑
                                        </button>

                                        <button
                                            className="right-navigation-button"
                                            onClick={alternarCurtidas}
                                            title="Mostrar menos"
                                        >
                                            <span className="right-show-more-arrow">
                                                ↓
                                            </span>
                                        </button>

                                        <button
                                            className="right-navigation-button"
                                            onClick={() => navegarCurtidas(1)}
                                            disabled={!podeDescer}
                                            title="Descer músicas"
                                        >
                                            ↓
                                        </button>

                                    </div>
                                )}

                            </div>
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
