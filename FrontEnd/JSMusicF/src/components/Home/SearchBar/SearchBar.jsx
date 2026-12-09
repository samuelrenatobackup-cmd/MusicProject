
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../services/api";
import { usePlayer } from "../../../contexts/PlayerContext";
import { useAuth } from "../../../contexts/AuthContext";
import "./SearchBar.css";

function SearchBar() {
    const [pesquisa, setPesquisa] = useState("");
    const [cadastradas, setCadastradas] = useState([]);
    const [resultados, setResultados] = useState([]);
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState("");
    const [focado, setFocado] = useState(false);

    const { selecionarMusica } = usePlayer();
    const { usuario } = useAuth();
    const navigate = useNavigate();

    // Dados reais do usuário logado
    const nomeUsuario =
        usuario?.nome ||
        usuario?.Nome ||
        usuario?.name ||
        "Usuário";

    const fotoUsuario =
        usuario?.urlImagem ||
        usuario?.UrlImagem ||
        usuario?.fotoPerfil ||
        usuario?.urlFoto ||
        usuario?.foto ||
        usuario?.imagem ||
        null;

    // Carrega as músicas cadastradas no JSMusic
    useEffect(() => {
        async function carregarCadastradas() {
            try {
                const resposta = await api.get("/Musica");
                setCadastradas(resposta.data);
            } catch (error) {
                console.error(
                    "Erro ao carregar músicas cadastradas:",
                    error
                );
            }
        }

        carregarCadastradas();
    }, []);

    // Pesquisa no Spotify
    useEffect(() => {
        let ativo = true;

        if (!pesquisa.trim() || !focado) {
            setResultados([]);
            setCarregando(false);
            setErro("");
            return;
        }

        const timer = setTimeout(async () => {
            try {
                setCarregando(true);
                setErro("");

                const resposta = await api.get("/Spotify/pesquisar", {
                    params: {
                        pesquisa: pesquisa.trim(),
                        limite: 3
                    }
                });

                if (!ativo) return;

                const musicasComAudio = resposta.data.map(
                    (musicaSpotify) => {
                        const cadastrada = cadastradas.find(
                            (musica) =>
                                musica.spotifyId === musicaSpotify.spotifyId
                        );

                        return {
                            ...musicaSpotify,
                            idMusica: cadastrada?.idMusica ?? null,
                            urlAudio: cadastrada?.urlAudio ?? null
                        };
                    }
                );

                setResultados(musicasComAudio.slice(0, 3));

            } catch (error) {
                console.error(
                    "Erro ao pesquisar no Spotify:",
                    error
                );

                if (ativo) {
                    setResultados([]);
                    setErro(
                        "Não foi possível pesquisar no Spotify."
                    );
                }
            } finally {
                if (ativo) {
                    setCarregando(false);
                }
            }
        }, 350);

        return () => {
            ativo = false;
            clearTimeout(timer);
        };
    }, [pesquisa, focado, cadastradas]);

    function obterArtistas(musica) {
        if (Array.isArray(musica.artistas)) {
            return musica.artistas.join(", ");
        }

        return musica.artistas || "Artista desconhecido";
    }

    function tocarMusica(musica) {
        if (!musica.urlAudio) return;

        selecionarMusica(musica);
        setPesquisa("");
        setFocado(false);
    }

    function tratarErroImagem(event) {
        event.currentTarget.style.display = "none";

        const fallback =
            event.currentTarget.parentElement.querySelector(
                ".user-avatar-fallback"
            );

        if (fallback) {
            fallback.style.display = "flex";
        }
    }

    return (
        <header className="searchbar">

            {/* PESQUISA */}
            <div className="searchbar-search">

                <div className="searchbar-input">
                    <span className="search-icon">⌕</span>

                    <input
                        type="text"
                        value={pesquisa}
                        placeholder="Pesquisar músicas, artistas, álbuns..."
                        onChange={(e) => setPesquisa(e.target.value)}
                        onFocus={() => setFocado(true)}
                        onKeyDown={(e) => {
                            if (e.key === "Escape") {
                                setPesquisa("");
                                setFocado(false);
                            }
                        }}
                    />

                    {pesquisa && (
                        <button
                            className="search-clear"
                            type="button"
                            onClick={() => setPesquisa("")}
                            aria-label="Limpar pesquisa"
                        >
                            ×
                        </button>
                    )}
                </div>

                {/* RESULTADOS DA PESQUISA */}
                {focado && pesquisa.trim() && (
                    <div className="search-results">

                        {carregando && (
                            <p className="search-message">
                                Pesquisando no Spotify...
                            </p>
                        )}

                        {!carregando && erro && (
                            <p className="search-message search-error">
                                {erro}
                            </p>
                        )}

                        {!carregando &&
                            !erro &&
                            resultados.length === 0 && (
                                <p className="search-message">
                                    Nenhuma música encontrada.
                                </p>
                            )}

                        {!carregando &&
                            !erro &&
                            resultados.map((musica) => {
                                const audioDisponivel =
                                    Boolean(musica.urlAudio);

                                return (
                                    <button
                                        type="button"
                                        key={musica.spotifyId}
                                        className={`search-result ${
                                            !audioDisponivel
                                                ? "unavailable"
                                                : ""
                                        }`}
                                        onClick={() =>
                                            tocarMusica(musica)
                                        }
                                        disabled={!audioDisponivel}
                                    >
                                        <img
                                            src={
                                                musica.urlImagem ||
                                                "/placeholder-music.png"
                                            }
                                            alt={musica.nome}
                                            className="search-result-cover"
                                        />

                                        <div className="search-result-info">

                                            <span className="search-result-name">
                                                {musica.nome}
                                            </span>

                                            <span className="search-result-artist">
                                                {obterArtistas(musica)}
                                            </span>

                                            <span className="search-result-status">
                                                {audioDisponivel
                                                    ? "● Áudio disponível"
                                                    : "○ Áudio indisponível"}
                                            </span>

                                        </div>

                                        {audioDisponivel && (
                                            <span className="search-result-play">
                                                ▶
                                            </span>
                                        )}
                                    </button>
                                );
                            })}

                    </div>
                )}
            </div>

            {/* PERFIL E CONFIGURAÇÕES */}
            <div className="searchbar-actions">

                <div className="user-profile">

                    <div className="user-avatar">

                        {fotoUsuario && (
                            <img
                                src={fotoUsuario}
                                alt="Foto do usuário"
                                onError={tratarErroImagem}
                            />
                        )}

                        <span
                            className="user-avatar-fallback"
                            style={{
                                display: fotoUsuario ? "none" : "flex"
                            }}
                        >
                            <svg
                                width="21"
                                height="21"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <circle cx="12" cy="8" r="4" />
                                <path d="M5 21a7 7 0 0 1 14 0" />
                            </svg>
                        </span>

                    </div>

                    <span className="user-name">
                        {nomeUsuario}
                    </span>

                </div>

                <button
                    className="settings-button"
                    type="button"
                    aria-label="Configurações"
                    title="Configurações"
                    onClick={() => navigate("/Configuracoes")}
                >
                    <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <circle cx="12" cy="12" r="3" />
                        <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.7 2.94-.08-.03a1.7 1.7 0 0 0-1.8.27l-.08.06h-3.4l-.03-.08a1.7 1.7 0 0 0-1.42-1.12l-.1-.01-2.94-1.7.03-.08a1.7 1.7 0 0 0-.27-1.8l-.06-.08v-3.4l.08-.03a1.7 1.7 0 0 0 1.12-1.42l.01-.1 1.7-2.94.08.03a1.7 1.7 0 0 0 1.8-.27l.08-.06h3.4l.03.08a1.7 1.7 0 0 0 1.42 1.12l.1.01 2.94 1.7-.03.08a1.7 1.7 0 0 0 .27 1.8l.06.08z" />
                    </svg>
                </button>

            </div>
        </header>
    );
}

export default SearchBar;
