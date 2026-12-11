
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import { usePlayer } from "../../contexts/PlayerContext";

import Sidebar from "../../components/Home/SideBar/SideBar";
import SearchBar from "../../components/Home/SearchBar/SearchBar";
import MusicPlayer from "../../components/Home/MusicPlayer/MusicPlayer";

import "./Playlists.css";

function Playlists() {
    const navigate = useNavigate();
    const { id } = useParams();

    const { selecionarMusica, definirFilaMusicas } = usePlayer();

    const [playlists, setPlaylists] = useState([]);
    const [musicas, setMusicas] = useState([]);

    const [carregando, setCarregando] = useState(true);
    const [carregandoMusicas, setCarregandoMusicas] = useState(false);

    const [erro, setErro] = useState("");
    const [erroMusicas, setErroMusicas] = useState("");

    const [pesquisa, setPesquisa] = useState("");
    const [processandoRemocao, setProcessandoRemocao] = useState(new Set());

    const [modalAberto, setModalAberto] = useState(false);
    const [nome, setNome] = useState("");
    const [criando, setCriando] = useState(false);

    const playlistSelecionada = playlists.find(
        playlist => Number(playlist.idPlaylist) === Number(id)
    );

    // =========================================
    // CARREGAR PLAYLISTS
    // =========================================

    const carregarPlaylists = useCallback(async () => {
        try {
            setCarregando(true);
            setErro("");

            const resposta = await api.get("/Playlist");

            setPlaylists(
                Array.isArray(resposta.data) ? resposta.data : []
            );
        } catch (error) {
            console.error("Erro ao carregar playlists:", error);
            setErro("Não foi possível carregar suas playlists.");
        } finally {
            setCarregando(false);
        }
    }, []);

    useEffect(() => {
        carregarPlaylists();
    }, [carregarPlaylists]);

    // =========================================
    // CARREGAR MÚSICAS DA PLAYLIST
    // =========================================

    useEffect(() => {
        let ativo = true;

        async function carregarMusicasPlaylist() {
            if (!id) {
                setMusicas([]);
                setErroMusicas("");
                setCarregandoMusicas(false);
                return;
            }

            try {
                setCarregandoMusicas(true);
                setErroMusicas("");

                const resposta = await api.get(
                    `/Playlist/${id}/musicas`
                );

                if (!ativo) return;

                const lista = Array.isArray(resposta.data)
                    ? resposta.data
                    : [];

                const normalizadas = lista.map(musica => ({
                    ...musica,
                    idMusica: Number(musica.idMusica),
                    nome: musica.nomeMusica || musica.nome || "Música sem nome",
                    artistas: musica.artistas || "Artista desconhecido",
                    duracaoMs: musica.duracaoMs || 0,
                    urlImagem: musica.urlImagem || "",
                    urlAudio: musica.urlAudio || ""
                }));

                setMusicas(normalizadas);

            } catch (error) {
                console.error(
                    "Erro ao carregar músicas da playlist:",
                    error
                );

                if (ativo) {
                    setErroMusicas(
                        "Não foi possível carregar as músicas desta playlist."
                    );
                }
            } finally {
                if (ativo) {
                    setCarregandoMusicas(false);
                }
            }
        }

        carregarMusicasPlaylist();

        return () => {
            ativo = false;
        };

    }, [id]);

    // =========================================
    // FILTRAR PLAYLISTS
    // =========================================

    const playlistsFiltradas = useMemo(() => {
        return playlists.filter(playlist =>
            (playlist.nome || "")
                .toLowerCase()
                .includes(pesquisa.toLowerCase().trim())
        );
    }, [playlists, pesquisa]);

    // =========================================
    // CRIAR PLAYLIST
    // =========================================

    async function criarPlaylist(e) {
        e.preventDefault();

        if (!nome.trim()) return;

        try {
            setCriando(true);

            const resposta = await api.post("/Playlist", {
                nome: nome.trim(),
                publica: false
            });

            setPlaylists(anterior => [
                ...anterior,
                resposta.data
            ]);

            setNome("");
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

    // =========================================
    // REMOVER MÚSICA DA PLAYLIST
    // =========================================

    async function removerMusica(idMusica) {
        const idPlaylist = Number(id);
        const idMusicaNumerico = Number(idMusica);

        if (!idPlaylist || !idMusicaNumerico) return;

        if (processandoRemocao.has(idMusicaNumerico)) return;

        try {
            setProcessandoRemocao(anterior => {
                const novo = new Set(anterior);
                novo.add(idMusicaNumerico);
                return novo;
            });

            await api.delete(
                `/Playlist/${idPlaylist}/musicas/${idMusicaNumerico}`
            );

            setMusicas(anterior =>
                anterior.filter(
                    musica =>
                        Number(musica.idMusica) !== idMusicaNumerico
                )
            );

            setErroMusicas("");

        } catch (error) {
            console.error(
                "Erro ao remover música da playlist:",
                error
            );

            alert(
                error.response?.data?.mensagem ||
                "Não foi possível remover a música desta playlist."
            );
        } finally {
            setProcessandoRemocao(anterior => {
                const novo = new Set(anterior);
                novo.delete(idMusicaNumerico);
                return novo;
            });
        }
    }

    // =========================================
    // REPRODUZIR MÚSICA
    // =========================================

    function reproduzirMusica(musica) {
        // Define as músicas desta playlist como fila
        definirFilaMusicas(musicas);

        // Reproduz a música selecionada
        selecionarMusica(musica);
    }

    // =========================================
    // MODAL
    // =========================================

    function fecharModal() {
        if (criando) return;

        setModalAberto(false);
        setNome("");
    }

    // =========================================
    // FORMATAÇÃO
    // =========================================

    function formatarDuracao(ms) {
        if (!ms) return "—";

        const minutos = Math.floor(ms / 60000);
        const segundos = Math.floor((ms % 60000) / 1000);

        return `${minutos}:${String(segundos).padStart(2, "0")}`;
    }

    function obterArtistas(musica) {
        if (Array.isArray(musica.artistas)) {
            return musica.artistas.join(", ");
        }

        return musica.artistas || "Artista desconhecido";
    }

    // =========================================
    // RENDERIZAÇÃO
    // =========================================

    return (
        <div className="playlists-container">

            <Sidebar />

            <main className="playlists-main">

                <SearchBar />

                <div className="playlists-content">

                    {!id ? (
                        <>
                            {/* CABEÇALHO */}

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

                            {/* COLEÇÃO */}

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
                                            onChange={e =>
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

                                {/* CARREGANDO */}

                                {carregando && (
                                    <div className="playlists-loading">
                                        <div className="playlist-spinner"></div>
                                        <p>Carregando suas playlists...</p>
                                    </div>
                                )}

                                {/* ERRO */}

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

                                {/* VAZIO */}

                                {!carregando &&
                                    !erro &&
                                    playlists.length === 0 && (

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

                                {/* PESQUISA SEM RESULTADOS */}

                                {!carregando &&
                                    !erro &&
                                    playlists.length > 0 &&
                                    playlistsFiltradas.length === 0 && (

                                        <div className="playlists-no-results">

                                            <span>⌕</span>

                                            <h3>Nenhuma playlist encontrada</h3>

                                            <p>
                                                Não encontramos playlists com esse nome.
                                            </p>

                                        </div>
                                    )}

                                {/* GRID DE PLAYLISTS */}

                                {!carregando &&
                                    !erro &&
                                    playlistsFiltradas.length > 0 && (

                                        <div className="playlists-grid">

                                            {playlistsFiltradas.map((playlist, index) => (

                                                <article
                                                    className="playlist-card"
                                                    key={playlist.idPlaylist}
                                                    role="button"
                                                    tabIndex={0}
                                                    onClick={() =>
                                                        navigate(
                                                            `/Playlists/${playlist.idPlaylist}`
                                                        )
                                                    }
                                                    onKeyDown={e => {
                                                        if (
                                                            e.key === "Enter" ||
                                                            e.key === " "
                                                        ) {
                                                            e.preventDefault();

                                                            navigate(
                                                                `/Playlists/${playlist.idPlaylist}`
                                                            );
                                                        }
                                                    }}
                                                >

                                                    <div
                                                        className={`playlist-card-cover cover-variant-${index % 5}`}
                                                    >
                                                        <div className="playlist-cover-glow"></div>

                                                        <span>♫</span>

                                                        <div className="playlist-cover-overlay">
                                                            <span>▶</span>
                                                        </div>

                                                    </div>

                                                    <div className="playlist-card-info">

                                                        <h3 title={playlist.nome}>
                                                            {playlist.nome}
                                                        </h3>

                                                        <div className="playlist-card-footer">

                                                            <span className="playlist-visibility private">
                                                                <span className="visibility-dot"></span>
                                                                Privada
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
                        </>
                    ) : (

                        <>
                            {/* VOLTAR */}

                            <button
                                type="button"
                                className="playlist-back-button"
                                onClick={() => navigate("/Playlists")}
                            >
                                ← Voltar para minhas playlists
                            </button>

                            {/* CABEÇALHO DA PLAYLIST */}

                            <header className="playlist-detail-header">

                                <div className="playlist-detail-cover">
                                    ♫
                                </div>

                                <div className="playlist-detail-info">

                                    <span className="playlists-subtitle">
                                        SUA COLEÇÃO
                                    </span>

                                    <h1>
                                        {playlistSelecionada?.nome || "Playlist"}
                                    </h1>

                                    <p>
                                        Playlist privada · {musicas.length} músicas
                                    </p>

                                </div>

                            </header>

                            {/* MÚSICAS */}

                            <section className="playlist-detail-section">

                                <div className="available-header">

                                    <div>
                                        <h2>Músicas da playlist</h2>

                                        <p>
                                            Gerencie e organize as músicas desta coleção.
                                        </p>
                                    </div>

                                    <span className="available-count">
                                        {musicas.length} músicas
                                    </span>

                                </div>

                                {carregandoMusicas && (
                                    <p className="available-message">
                                        Carregando músicas...
                                    </p>
                                )}

                                {!carregandoMusicas && erroMusicas && (
                                    <p className="available-message available-error">
                                        {erroMusicas}
                                    </p>
                                )}

                                {!carregandoMusicas &&
                                    !erroMusicas &&
                                    musicas.length === 0 && (

                                        <div className="playlist-detail-empty">

                                            <span>♫</span>

                                            <h3>Esta playlist está vazia</h3>

                                            <p>
                                                Adicione músicas à sua playlist
                                                para elas aparecerem aqui.
                                            </p>

                                        </div>
                                    )}

                                {!carregandoMusicas &&
                                    !erroMusicas &&
                                    musicas.length > 0 && (

                                        <div className="available-list">

                                            {musicas.map((musica, index) => {

                                                const idMusica = Number(musica.idMusica);

                                                const processando =
                                                    processandoRemocao.has(idMusica);

                                                return (
                                                    <div
                                                        className="available-row"
                                                        key={idMusica}
                                                    >

                                                        <span className="playlist-track-number">
                                                            {String(index + 1).padStart(2, "0")}
                                                        </span>

                                                        <img
                                                            className="available-cover"
                                                            src={
                                                                musica.urlImagem ||
                                                                "/placeholder-music.png"
                                                            }
                                                            alt={musica.nome}
                                                        />

                                                        <div className="available-info">

                                                            <span className="available-name">
                                                                {musica.nome}
                                                            </span>

                                                            <span className="available-artist">
                                                                {obterArtistas(musica)}
                                                            </span>

                                                        </div>

                                                        <span className="available-duration">
                                                            {formatarDuracao(musica.duracaoMs)}
                                                        </span>

                                                        <button
                                                            type="button"
                                                            className="available-play"
                                                            title="Reproduzir música"
                                                            onClick={() =>
                                                                reproduzirMusica(musica)
                                                            }
                                                            disabled={!musica.urlAudio}
                                                        >
                                                            ▶
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="playlist-remove-button"
                                                            title="Remover da playlist"
                                                            aria-label={`Remover ${musica.nome} da playlist`}
                                                            disabled={processando}
                                                            onClick={() =>
                                                                removerMusica(idMusica)
                                                            }
                                                        >
                                                            {processando ? "..." : "×"}
                                                        </button>

                                                    </div>
                                                );
                                            })}

                                        </div>
                                    )}

                            </section>
                        </>
                    )}

                </div>

            </main>

            <MusicPlayer />

            {/* MODAL DE CRIAÇÃO */}

            {modalAberto && (

                <div
                    className="playlist-modal-overlay"
                    onClick={fecharModal}
                >

                    <div
                        className="playlist-modal"
                        onClick={e => e.stopPropagation()}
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
                                onChange={e => setNome(e.target.value)}
                                maxLength={100}
                                autoFocus
                                required
                            />

                            <div className="playlist-private-notice">

                                <span>🔒</span>

                                <div>
                                    <strong>Playlist privada</strong>

                                    <small>
                                        Suas playlists são privadas e só você pode acessá-las.
                                    </small>
                                </div>

                            </div>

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
