
import { useEffect, useMemo, useState } from "react";
import api from "../../../services/api";
import { usePlayer } from "../../../contexts/PlayerContext";
import "./Playlist.css";

function Playlist() {
    const [musicas, setMusicas] = useState([]);
    const [curtidas, setCurtidas] = useState(new Set());
    const [processandoCurtida, setProcessandoCurtida] = useState(new Set());
    const [carregandoCurtidas, setCarregandoCurtidas] = useState(true);

    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    const [filtro, setFiltro] = useState("todos");
    const [albumSelecionado, setAlbumSelecionado] = useState(null);

    // Modal de playlists
    const [modalPlaylistAberto, setModalPlaylistAberto] = useState(false);
    const [musicaSelecionada, setMusicaSelecionada] = useState(null);
    const [playlists, setPlaylists] = useState([]);
    const [carregandoPlaylists, setCarregandoPlaylists] = useState(false);
    const [erroPlaylists, setErroPlaylists] = useState("");
    const [adicionandoPlaylist, setAdicionandoPlaylist] = useState(null);
    const [mensagemPlaylist, setMensagemPlaylist] = useState("");

    const { selecionarMusica, definirFilaMusicas } = usePlayer();

    // Carregar músicas disponíveis
    useEffect(() => {
        let ativo = true;

        async function carregarMusicas() {
            try {
                setCarregando(true);

                const resposta = await api.get("/Musica");

                if (!ativo) return;

                const disponiveis = resposta.data.filter(
                    (musica) => musica.urlAudio
                );

                setMusicas(disponiveis);
                definirFilaMusicas(disponiveis);
                setErro("");
            } catch (error) {
                console.error("Erro ao carregar músicas:", error);

                if (ativo) {
                    setErro("Não foi possível carregar as músicas.");
                }
            } finally {
                if (ativo) {
                    setCarregando(false);
                }
            }
        }

        carregarMusicas();

        return () => {
            ativo = false;
        };
    }, []);

    // Carregar músicas curtidas pelo usuário
    useEffect(() => {
        let ativo = true;

        async function carregarCurtidas() {
            try {
                const resposta = await api.get("/Playlist/curtidas");

                if (!ativo) return;

                const ids = resposta.data.map(
                    (musica) => Number(musica.idMusica)
                );

                setCurtidas(new Set(ids));
            } catch (error) {
                console.error("Erro ao carregar curtidas:", error);
            } finally {
                if (ativo) {
                    setCarregandoCurtidas(false);
                }
            }
        }

        carregarCurtidas();

        return () => {
            ativo = false;
        };
    }, []);

    // Agrupar músicas por álbum
    const albuns = useMemo(() => {
        const agrupados = {};

        musicas.forEach((musica) => {
            const nomeAlbum = musica.album?.trim() || "Sem álbum";

            if (!agrupados[nomeAlbum]) {
                agrupados[nomeAlbum] = [];
            }

            agrupados[nomeAlbum].push(musica);
        });

        return Object.entries(agrupados).map(([nome, faixas]) => ({
            nome,
            faixas,
            capa: faixas[0]?.urlImagem
        }));
    }, [musicas]);

    // Músicas do álbum selecionado
    const musicasExibidas = useMemo(() => {
        if (!albumSelecionado) return musicas;

        return musicas.filter(
            (musica) =>
                (musica.album?.trim() || "Sem álbum") === albumSelecionado
        );
    }, [musicas, albumSelecionado]);

    function obterArtistas(musica) {
        if (Array.isArray(musica.artistas)) {
            return musica.artistas.join(", ");
        }

        return musica.artistas || "Artista desconhecido";
    }

    function formatarDuracao(ms) {
        if (!ms) return "—";

        const minutos = Math.floor(ms / 60000);
        const segundos = Math.floor((ms % 60000) / 1000);

        return `${minutos}:${String(segundos).padStart(2, "0")}`;
    }

    // Curtir ou remover música das curtidas
    async function alternarCurtida(idMusica) {
        const id = Number(idMusica);

        if (processandoCurtida.has(id) || carregandoCurtidas) {
            return;
        }

        const jaCurtida = curtidas.has(id);

        setProcessandoCurtida((anterior) => {
            const novo = new Set(anterior);
            novo.add(id);
            return novo;
        });

        try {
            if (jaCurtida) {
                await api.delete(`/Playlist/curtidas/${id}`);

                setCurtidas((anterior) => {
                    const novo = new Set(anterior);
                    novo.delete(id);
                    return novo;
                });
            } else {
                await api.post(`/Playlist/curtidas/${id}`);

                setCurtidas((anterior) => {
                    const novo = new Set(anterior);
                    novo.add(id);
                    return novo;
                });
            }

            window.dispatchEvent(new Event("curtidas-atualizadas"));
        } catch (error) {
            console.error("Erro ao atualizar curtida:", error);

            alert(
                error.response?.status === 401
                    ? "Faça login para curtir músicas."
                    : "Não foi possível atualizar sua curtida."
            );
        } finally {
            setProcessandoCurtida((anterior) => {
                const novo = new Set(anterior);
                novo.delete(id);
                return novo;
            });
        }
    }

    // Abrir modal e carregar playlists personalizadas
    async function abrirModalPlaylist(musica) {
        setMusicaSelecionada(musica);
        setModalPlaylistAberto(true);
        setPlaylists([]);
        setErroPlaylists("");
        setMensagemPlaylist("");
        setCarregandoPlaylists(true);

        try {
            const resposta = await api.get("/Playlist");

            const playlistsPersonalizadas = resposta.data.filter(
                (playlist) =>
                    playlist.tipoPlaylist?.toLowerCase() === "personalizada"
            );

            setPlaylists(playlistsPersonalizadas);
        } catch (error) {
            console.error("Erro ao carregar playlists:", error);

            setErroPlaylists(
                error.response?.status === 401
                    ? "Faça login para adicionar músicas às suas playlists."
                    : "Não foi possível carregar suas playlists."
            );
        } finally {
            setCarregandoPlaylists(false);
        }
    }

    // Adicionar música à playlist selecionada
    async function adicionarMusicaPlaylist(playlist) {
        if (!musicaSelecionada || adicionandoPlaylist !== null) {
            return;
        }

        setAdicionandoPlaylist(playlist.idPlaylist);
        setMensagemPlaylist("");

        try {
            await api.post(
                `/Playlist/${playlist.idPlaylist}/musicas`,
                {
                    idMusica: Number(musicaSelecionada.idMusica)
                }
            );

            setMensagemPlaylist(
                `Música adicionada à playlist "${playlist.nome}"!`
            );
        } catch (error) {
            console.error("Erro ao adicionar música à playlist:", error);

            const mensagem = error.response?.data;

            setMensagemPlaylist(
                typeof mensagem === "string"
                    ? mensagem
                    : "Não foi possível adicionar a música à playlist."
            );
        } finally {
            setAdicionandoPlaylist(null);
        }
    }

    function fecharModalPlaylist() {
        if (adicionandoPlaylist !== null) return;

        setModalPlaylistAberto(false);
        setMusicaSelecionada(null);
        setMensagemPlaylist("");
    }

    function selecionarFiltro(novoFiltro) {
        setFiltro(novoFiltro);
        setAlbumSelecionado(null);
    }

    return (
        <section className="playlist-section">

            <div className="available-header">
                <div>
                    <h2>
                        {albumSelecionado || "Explore suas músicas"}
                    </h2>

                    <p>
                        {albumSelecionado
                            ? "Músicas deste álbum"
                            : "Encontre suas músicas favoritas"}
                    </p>
                </div>

                <span className="available-count">
                    {filtro === "albuns" && !albumSelecionado
                        ? `${albuns.length} álbuns`
                        : `${musicasExibidas.length} músicas`}
                </span>
            </div>

            {/* FILTROS */}
            <div className="available-filters">
                {albumSelecionado ? (
                    <button
                        type="button"
                        className="filter-button active"
                        onClick={() => setAlbumSelecionado(null)}
                    >
                        ← Voltar aos álbuns
                    </button>
                ) : (
                    <>
                        <button
                            type="button"
                            className={`filter-button ${
                                filtro === "todos" ? "active" : ""
                            }`}
                            onClick={() => selecionarFiltro("todos")}
                        >
                            Todos
                        </button>

                        <button
                            type="button"
                            className={`filter-button ${
                                filtro === "albuns" ? "active" : ""
                            }`}
                            onClick={() => selecionarFiltro("albuns")}
                        >
                            Álbuns
                        </button>
                    </>
                )}
            </div>

            {/* CARREGAMENTO */}
            {carregando && (
                <p className="available-message">
                    Carregando músicas...
                </p>
            )}

            {/* ERRO */}
            {!carregando && erro && (
                <p className="available-message available-error">
                    {erro}
                </p>
            )}

            {/* LISTA VAZIA */}
            {!carregando && !erro && musicas.length === 0 && (
                <p className="available-message">
                    Ainda não existem músicas com áudio disponível.
                </p>
            )}

            {/* CONTEÚDO */}
            {!carregando && !erro && musicas.length > 0 && (

                <>
                    {/* VISUALIZAÇÃO DE ÁLBUNS */}
                    {filtro === "albuns" && !albumSelecionado ? (

                        <div className="music-card-grid">

                            {albuns.map((album) => (
                                <article
                                    className="music-card album-card"
                                    key={album.nome}
                                >
                                    <div className="music-card-cover">
                                        <img
                                            src={
                                                album.capa ||
                                                "/placeholder-music.png"
                                            }
                                            alt={album.nome}
                                        />

                                        <span className="music-card-count">
                                            {album.faixas.length} faixas
                                        </span>
                                    </div>

                                    <div className="music-card-info">
                                        <h3>{album.nome}</h3>

                                        <p>
                                            {obterArtistas(album.faixas[0])}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        className="album-open-button"
                                        onClick={() =>
                                            setAlbumSelecionado(album.nome)
                                        }
                                    >
                                        Ver músicas
                                    </button>
                                </article>
                            ))}

                        </div>

                    ) : (

                        /* VISUALIZAÇÃO DE MÚSICAS */
                        <div className="music-card-grid">

                            {musicasExibidas.map((musica) => {
                                const id = Number(musica.idMusica);
                                const curtida = curtidas.has(id);
                                const processando = processandoCurtida.has(id);

                                return (
                                    <article
                                        className="music-card"
                                        key={musica.idMusica}
                                    >
                                        <div className="music-card-cover">

                                            <img
                                                src={
                                                    musica.urlImagem ||
                                                    "/placeholder-music.png"
                                                }
                                                alt={musica.nome}
                                            />

                                            <button
                                                type="button"
                                                className="music-card-play"
                                                title="Reproduzir música"
                                                aria-label={`Reproduzir ${musica.nome}`}
                                                onClick={() =>
                                                    selecionarMusica(musica)
                                                }
                                            >
                                                ▶
                                            </button>

                                        </div>

                                        <div className="music-card-info">
                                            <h3>{musica.nome}</h3>

                                            <p>
                                                {obterArtistas(musica)}
                                            </p>

                                            <span>
                                                {formatarDuracao(
                                                    musica.duracaoMs
                                                )}
                                            </span>
                                        </div>

                                        <div className="music-card-actions">

                                            <button
                                                type="button"
                                                className="available-add"
                                                title="Adicionar à playlist"
                                                aria-label="Adicionar à playlist"
                                                onClick={() =>
                                                    abrirModalPlaylist(musica)
                                                }
                                            >
                                                +
                                            </button>

                                            <button
                                                type="button"
                                                className={`available-like ${
                                                    curtida ? "liked" : ""
                                                }`}
                                                title={
                                                    curtida
                                                        ? "Remover das curtidas"
                                                        : "Adicionar às curtidas"
                                                }
                                                aria-label={
                                                    curtida
                                                        ? "Remover das curtidas"
                                                        : "Adicionar às curtidas"
                                                }
                                                disabled={
                                                    processando ||
                                                    carregandoCurtidas
                                                }
                                                onClick={() =>
                                                    alternarCurtida(id)
                                                }
                                            >
                                                {curtida ? "♥" : "♡"}
                                            </button>

                                        </div>
                                    </article>
                                );
                            })}

                        </div>
                    )}

                </>
            )}

            {/* MODAL DE PLAYLISTS */}
            {modalPlaylistAberto && (
                <div
                    className="playlist-modal-overlay"
                    onClick={fecharModalPlaylist}
                >
                    <div
                        className="playlist-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="playlist-modal-header">
                            <div>
                                <h2>Adicionar à playlist</h2>

                                <p>
                                    {musicaSelecionada?.nome}
                                </p>
                            </div>

                            <button
                                type="button"
                                className="playlist-modal-close"
                                onClick={fecharModalPlaylist}
                                disabled={adicionandoPlaylist !== null}
                            >
                                ×
                            </button>
                        </div>

                        <div className="playlist-modal-content">

                            {carregandoPlaylists && (
                                <p className="playlist-modal-message">
                                    Carregando suas playlists...
                                </p>
                            )}

                            {!carregandoPlaylists && erroPlaylists && (
                                <p className="playlist-modal-message playlist-modal-error">
                                    {erroPlaylists}
                                </p>
                            )}

                            {!carregandoPlaylists &&
                                !erroPlaylists &&
                                playlists.length === 0 && (
                                    <p className="playlist-modal-message">
                                        Você ainda não possui playlists personalizadas.
                                    </p>
                                )}

                            {!carregandoPlaylists &&
                                !erroPlaylists &&
                                playlists.map((playlist) => (
                                    <button
                                        type="button"
                                        className="playlist-modal-item"
                                        key={playlist.idPlaylist}
                                        disabled={
                                            adicionandoPlaylist !== null
                                        }
                                        onClick={() =>
                                            adicionarMusicaPlaylist(playlist)
                                        }
                                    >
                                        <span className="playlist-modal-icon">
                                            <span>♫</span>
                                        </span>

                                        <span className="playlist-modal-name">
                                            {playlist.nome}
                                        </span>

                                        <span className="playlist-modal-action">
                                            {adicionandoPlaylist ===
                                            playlist.idPlaylist
                                                ? "Adicionando..."
                                                : "+"}
                                        </span>
                                    </button>
                                ))}

                        </div>

                        {mensagemPlaylist && (
                            <p
                                className={`playlist-modal-feedback ${
                                    mensagemPlaylist.includes(
                                        "adicionada à playlist"
                                    )
                                        ? "success"
                                        : "error"
                                }`}
                            >
                                {mensagemPlaylist}
                            </p>
                        )}
                    </div>
                </div>
            )}

        </section>
    );
}

export default Playlist;
