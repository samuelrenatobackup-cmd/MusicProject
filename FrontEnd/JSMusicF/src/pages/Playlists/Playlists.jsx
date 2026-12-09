
import { useEffect, useState } from "react";
import api from "../../services/api";
import "./Playlists.css";

function Playlists() {
    const [playlists, setPlaylists] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    const [modalAberto, setModalAberto] = useState(false);
    const [nome, setNome] = useState("");
    const [publica, setPublica] = useState(false);
    const [criando, setCriando] = useState(false);

    async function carregarPlaylists() {
        try {
            setCarregando(true);
            setErro("");

            const resposta = await api.get("/Playlist");
            setPlaylists(resposta.data);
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

    async function criarPlaylist(e) {
        e.preventDefault();

        if (!nome.trim()) return;

        try {
            setCriando(true);

            const resposta = await api.post("/Playlist", {
                nome: nome.trim(),
                publica
            });

            setPlaylists(prev => [...prev, resposta.data]);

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

    return (
        <main className="playlists-page">

            <header className="playlists-header">
                <div>
                    <span className="playlists-subtitle">
                        SUA BIBLIOTECA
                    </span>

                    <h1>Minhas <span>Playlists</span></h1>

                    <p>Organize suas músicas do seu jeito.</p>
                </div>

                <button
                    className="playlist-create-button"
                    onClick={() => setModalAberto(true)}
                >
                    + Criar Playlist
                </button>
            </header>

            <section className="playlists-content">

                {carregando && (
                    <p className="playlists-message">
                        Carregando suas playlists...
                    </p>
                )}

                {!carregando && erro && (
                    <div className="playlists-error">
                        {erro}
                        <button onClick={carregarPlaylists}>
                            Tentar novamente
                        </button>
                    </div>
                )}

                {!carregando && !erro && playlists.length === 0 && (
                    <div className="playlists-empty">
                        <div className="playlists-empty-icon">♫</div>

                        <h2>Nenhuma playlist por aqui</h2>

                        <p>
                            Crie sua primeira playlist e organize
                            suas músicas favoritas.
                        </p>

                        <button
                            onClick={() => setModalAberto(true)}
                        >
                            + Criar minha primeira playlist
                        </button>
                    </div>
                )}

                {!carregando && !erro && playlists.length > 0 && (
                    <div className="playlists-grid">
                        {playlists.map(playlist => (
                            <article
                                className="playlist-card"
                                key={playlist.idPlaylist}
                            >
                                <div className="playlist-card-cover">
                                    <span>♫</span>
                                </div>

                                <div className="playlist-card-info">
                                    <h3>{playlist.nome}</h3>

                                    <p>
                                        {playlist.publica
                                            ? "Playlist pública"
                                            : "Playlist privada"}
                                    </p>
                                </div>
                            </article>
                        ))}
                    </div>
                )}

            </section>

            {modalAberto && (
                <div
                    className="playlist-modal-overlay"
                    onClick={() => setModalAberto(false)}
                >
                    <div
                        className="playlist-modal"
                        onClick={e => e.stopPropagation()}
                    >
                        <button
                            className="playlist-modal-close"
                            onClick={() => setModalAberto(false)}
                        >
                            ×
                        </button>

                        <div className="playlist-modal-icon">♫</div>

                        <h2>Criar Playlist</h2>

                        <p>
                            Dê um nome para sua nova playlist.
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
                                onChange={e => setNome(e.target.value)}
                                maxLength={100}
                                required
                            />

                            <label className="playlist-public-toggle">
                                <input
                                    type="checkbox"
                                    checked={publica}
                                    onChange={e => setPublica(e.target.checked)}
                                />
                                Tornar playlist pública
                            </label>

                            <button
                                type="submit"
                                disabled={criando || !nome.trim()}
                            >
                                {criando ? "Criando..." : "Criar Playlist"}
                            </button>
                        </form>
                    </div>
                </div>
            )}

        </main>
    );
}

export default Playlists;
