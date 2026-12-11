
import { useEffect, useMemo, useState } from "react";
import api from "../../services/api";

import Sidebar from "../../components/Home/SideBar/SideBar";
import SearchBar from "../../components/Home/SearchBar/SearchBar";
import MusicPlayer from "../../components/Home/MusicPlayer/MusicPlayer";

import "./Playlists.css";

function Playlists() {
    const [playlists, setPlaylists] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    const [pesquisa, setPesquisa] = useState("");

    const [modalAberto, setModalAberto] = useState(false);
    const [nome, setNome] = useState("");
    const [publica, setPublica] = useState(false);
    const [criando, setCriando] = useState(false);

    async function carregarPlaylists() {
        try {
            setCarregando(true);
            setErro("");

            const resposta = await api.get("/Playlist");
            setPlaylists(Array.isArray(resposta.data) ? resposta.data : []);
        } catch (error) {
            console.error("Erro ao carregar playlists:", error);
            setErro("Não foi possível carregar suas playlists.");
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarPlaylists();
    }, []);

    const playlistsFiltradas = useMemo(() => {
        return playlists.filter((playlist) =>
            (playlist.nome || "")
                .toLowerCase()
                .includes(pesquisa.toLowerCase().trim())
        );
    }, [playlists, pesquisa]);

    async function criarPlaylist(e) {
        e.preventDefault();

        if (!nome.trim()) return;

        try {
            setCriando(true);

            const resposta = await api.post("/Playlist", {
                nome: nome.trim(),
                publica
            });

            setPlaylists((prev) => [...prev, resposta.data]);

            setNome("");
            setPublica(false);
            setModalAberto(false);
        } catch (error) {
            console.error("Erro ao criar playlist:", error);

            alert(
                error.response?.data?.mensagem ||
                "Não foi possível criar a playlist."
            );
        } finally {
            setCriando(false);
        }
    }

    function fecharModal() {
        if (criando) return;

        setModalAberto(false);
        setNome("");
        setPublica(false);
    }

    return (
        <div className="playlists-container">
            <Sidebar />

            <main className="playlists-main">
                <SearchBar />

                <div className="playlists-content">
                    <header className="playlists-header">
                        <div className="playlists-heading">
                            <span className="playlists-subtitle">
                                SUA BIBLIOTECA
                            </span>

                            <h1>Minhas Playlists</h1>

                            <p>
                                Todas as suas playlists em um só lugar.
                                Organize suas músicas do seu jeito.
                            </p>
                        </div>

                        <button
                            className="playlist-create-button"
                            onClick={() => setModalAberto(true)}
                        >
                            <span>+</span>
                            Criar Playlist
                        </button>
                    </header>

                    <section className="playlists-library">
                        <div className="playlists-section-header">
                            <div>
                                <h2>Sua coleção</h2>
                                <p>
                                    {playlists.length === 1
                                        ? "1 playlist criada"
                                        : `${playlists.length} playlists criadas`}
                                </p>
                            </div>

                            <div className="playlists-search">
                                <span>⌕</span>

                                <input
                                    type="text"
                                    placeholder="Buscar playlist..."
                                    value={pesquisa}
                                    onChange={(e) =>
                                        setPesquisa(e.target.value)
                                    }
                                />

                                {pesquisa && (
                                    <button
                                        type="button"
                                        onClick={() => setPesquisa("")}
                                        aria-label="Limpar pesquisa"
                                    >
                                        ×
                                    </button>
                                )}
                            </div>
                        </div>

                        {carregando && (
                            <div className="playlists-loading">
                                <div className="playlist-spinner"></div>
                                <p>Carregando suas playlists...</p>
                            </div>
                        )}

                        {!carregando && erro && (
                            <div className="playlists-error">
                                <span>!</span>

                                <h3>Não foi possível carregar</h3>

                                <p>{erro}</p>

                                <button onClick={carregarPlaylists}>
                                    Tentar novamente
                                </button>
                            </div>
                        )}

                        {!carregando && !erro && playlists.length === 0 && (
                            <div className="playlists-empty">
                                <div className="playlists-empty-art">
                                    <span>♫</span>
                                </div>

                                <h2>Sua coleção começa aqui</h2>

                                <p>
                                    Você ainda não criou nenhuma playlist.
                                    Reúna suas músicas favoritas e crie sua
                                    primeira coleção.
                                </p>

                                <button
                                    onClick={() => setModalAberto(true)}
                                >
                                    + Criar minha primeira playlist
                                </button>
                            </div>
                        )}

                        {!carregando &&
                            !erro &&
                            playlists.length > 0 &&
                            playlistsFiltradas.length === 0 && (
                                <div className="playlists-no-results">
                                    <span>⌕</span>
                                    <h3>Nenhuma playlist encontrada</h3>
                                    <p>
                                        Não encontramos playlists com esse
                                        nome.
                                    </p>
                                </div>
                            )}

                        {!carregando &&
                            !erro &&
                            playlistsFiltradas.length > 0 && (
                                <div className="playlists-grid">
                                    {playlistsFiltradas.map((playlist, index) => (
                                        <article
                                            className="playlist-card"
                                            key={playlist.idPlaylist}
                                        >
                                            <div
                                                className={`playlist-card-cover cover-variant-${index % 5}`}
                                            >
                                                <div className="playlist-cover-glow"></div>
                                                <span>♫</span>

                                                <div className="playlist-cover-overlay">
                                                    <span>♪</span>
                                                </div>
                                            </div>

                                            <div className="playlist-card-info">
                                                <h3 title={playlist.nome}>
                                                    {playlist.nome}
                                                </h3>

                                                <div className="playlist-card-footer">
                                                    <span
                                                        className={
                                                            playlist.publica
                                                                ? "playlist-visibility public"
                                                                : "playlist-visibility private"
                                                        }
                                                    >
                                                        <span className="visibility-dot"></span>

                                                        {playlist.publica
                                                            ? "Pública"
                                                            : "Privada"}
                                                    </span>

                                                    <span className="playlist-music-icon">
                                                        ♫
                                                    </span>
                                                </div>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                    </section>
                </div>
            </main>

            <MusicPlayer />

            {modalAberto && (
                <div
                    className="playlist-modal-overlay"
                    onClick={fecharModal}
                >
                    <div
                        className="playlist-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="playlist-modal-close"
                            onClick={fecharModal}
                            disabled={criando}
                        >
                            ×
                        </button>

                        <div className="playlist-modal-icon">
                            ♫
                        </div>

                        <span className="playlist-modal-subtitle">
                            NOVA COLEÇÃO
                        </span>

                        <h2>Criar Playlist</h2>

                        <p>
                            Dê um nome para sua nova playlist e comece
                            a organizar suas músicas.
                        </p>

                        <form onSubmit={criarPlaylist}>
                            <label htmlFor="playlist-nome">
                                Nome da playlist
                            </label>

                            <input
                                id="playlist-nome"
                                type="text"
                                placeholder="Ex: Minhas favoritas"
                                value={nome}
                                onChange={(e) => setNome(e.target.value)}
                                maxLength={100}
                                autoFocus
                                required
                            />

                            <label className="playlist-public-toggle">
                                <input
                                    type="checkbox"
                                    checked={publica}
                                    onChange={(e) =>
                                        setPublica(e.target.checked)
                                    }
                                />

                                <span className="playlist-toggle-custom"></span>

                                <span>
                                    <strong>Playlist pública</strong>
                                    <small>
                                        Permitir que outros usuários encontrem
                                        sua playlist.
                                    </small>
                                </span>
                            </label>

                            <button
                                type="submit"
                                disabled={criando || !nome.trim()}
                            >
                                {criando
                                    ? "Criando playlist..."
                                    : "Criar Playlist"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Playlists;
