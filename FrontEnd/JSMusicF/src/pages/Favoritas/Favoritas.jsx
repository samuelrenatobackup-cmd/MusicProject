
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../../services/api";

import Sidebar from "../../components/Home/SideBar/SideBar";
import SearchBar from "../../components/Home/SearchBar/SearchBar";
import MusicPlayer from "../../components/Home/MusicPlayer/MusicPlayer";

import "./Favoritas.css";

function Favoritas() {
    const navigate = useNavigate();

    const [musicas, setMusicas] = useState([]);
    const [pesquisa, setPesquisa] = useState("");
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [mensagem, setMensagem] = useState("");
    const [processando, setProcessando] = useState(new Set());

    const carregarCurtidas = useCallback(async () => {
        try {
            setCarregando(true);
            setErro("");

            const resposta = await api.get("/Playlist/curtidas");

            setMusicas(Array.isArray(resposta.data) ? resposta.data : []);
        } catch (error) {
            console.error("Erro ao carregar músicas favoritas:", error);
            setErro("Não foi possível carregar suas músicas favoritas.");
            setMusicas([]);
        } finally {
            setCarregando(false);
        }
    }, []);

    useEffect(() => {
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
    }, [carregarCurtidas]);

    const musicasFiltradas = useMemo(() => {
        const termo = pesquisa.toLowerCase().trim();

        if (!termo) return musicas;

        return musicas.filter((musica) => {
            const nome = musica.nome || musica.name || "";

            const artistas = Array.isArray(musica.artistas)
                ? musica.artistas
                    .map((artista) =>
                        typeof artista === "string"
                            ? artista
                            : artista.nome || artista.name || ""
                    )
                    .join(" ")
                : musica.artistas ||
                  musica.artista ||
                  musica.artist ||
                  "";

            return `${nome} ${artistas}`.toLowerCase().includes(termo);
        });
    }, [musicas, pesquisa]);

    function adicionarMusica() {
        navigate("/Home");
    }

    // Remover curtida definitivamente do banco de dados
    async function removerCurtida(idMusica) {
        const id = Number(idMusica);

        if (!id || processando.has(id)) return;

        try {
            setMensagem("");

            setProcessando((anterior) => {
                const novo = new Set(anterior);
                novo.add(id);
                return novo;
            });

            // Excluir a música da playlist automática de Curtidas
            await api.delete(`/Playlist/curtidas/${id}`);

            // Atualizar a lista local somente após sucesso da API
            setMusicas((atuais) =>
                atuais.filter(
                    (musica) =>
                        Number(musica.idMusica || musica.id) !== id
                )
            );

            setMensagem("Música removida das suas curtidas com sucesso!");

            // Avisar os outros componentes do sistema
            window.dispatchEvent(
                new Event("curtidas-atualizadas")
            );

        } catch (error) {
            console.error("Erro ao remover música das curtidas:", error);

            if (error.response?.status === 401) {
                setMensagem("Sua sessão expirou. Faça login novamente.");
            } else {
                setMensagem(
                    error.response?.data?.mensagem ||
                    "Não foi possível remover a música das curtidas."
                );
            }
        } finally {
            setProcessando((anterior) => {
                const novo = new Set(anterior);
                novo.delete(id);
                return novo;
            });
        }
    }

    function obterArtistas(musica) {
        if (Array.isArray(musica.artistas)) {
            return musica.artistas
                .map((artista) =>
                    typeof artista === "string"
                        ? artista
                        : artista.nome || artista.name || ""
                )
                .filter(Boolean)
                .join(", ") || "Artista desconhecido";
        }

        return musica.artistas ||
            musica.artista ||
            musica.artist ||
            "Artista desconhecido";
    }

    return (
        <div className="favoritas-container">
            <Sidebar />

            <main className="favoritas-main">
                <SearchBar />

                <div className="favoritas-content">
                    <header className="favoritas-header">
                        <div className="favoritas-heading">
                            <span className="favoritas-subtitle">
                                SUA BIBLIOTECA
                            </span>

                            <h1>Músicas Favoritas</h1>

                            <p>
                                Todas as músicas que conquistaram seu coração.
                            </p>
                        </div>

                        <button
                            className="favoritas-add-button"
                            onClick={adicionarMusica}
                        >
                            <span>+</span>
                            Adicionar músicas
                        </button>
                    </header>

                    <section className="favoritas-library">
                        <div className="favoritas-section-header">
                            <div>
                                <h2>Suas curtidas</h2>

                                <p>
                                    {musicas.length === 1
                                        ? "1 música favorita"
                                        : `${musicas.length} músicas favoritas`}
                                </p>
                            </div>

                            <div className="favoritas-search">
                                <span>⌕</span>

                                <input
                                    type="text"
                                    placeholder="Buscar música ou artista..."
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

                        {mensagem && (
                            <div className="favoritas-notice">
                                <span>{mensagem}</span>

                                <button
                                    onClick={() => setMensagem("")}
                                    aria-label="Fechar mensagem"
                                >
                                    ×
                                </button>
                            </div>
                        )}

                        {carregando && (
                            <div className="favoritas-loading">
                                <div className="favoritas-spinner"></div>
                                <p>Carregando suas músicas...</p>
                            </div>
                        )}

                        {!carregando && erro && (
                            <div className="favoritas-error">
                                <span>!</span>
                                <h3>Não foi possível carregar</h3>
                                <p>{erro}</p>

                                <button onClick={carregarCurtidas}>
                                    Tentar novamente
                                </button>
                            </div>
                        )}

                        {!carregando && !erro && musicas.length === 0 && (
                            <div className="favoritas-empty">
                                <div className="favoritas-empty-icon">
                                    ♡
                                </div>

                                <h2>Suas favoritas aparecerão aqui</h2>

                                <p>
                                    Você ainda não curtiu nenhuma música.
                                    Explore o catálogo e adicione suas
                                    favoritas à sua biblioteca.
                                </p>

                                <button onClick={adicionarMusica}>
                                    + Explorar músicas
                                </button>
                            </div>
                        )}

                        {!carregando &&
                            !erro &&
                            musicas.length > 0 &&
                            musicasFiltradas.length === 0 && (
                                <div className="favoritas-no-results">
                                    <span>⌕</span>
                                    <h3>Nenhuma música encontrada</h3>
                                    <p>
                                        Tente pesquisar por outro nome
                                        ou artista.
                                    </p>
                                </div>
                            )}

                        {!carregando &&
                            !erro &&
                            musicasFiltradas.length > 0 && (
                                <div className="favoritas-table-wrapper">
                                    <div className="favoritas-table">
                                        <div className="favoritas-table-header">
                                            <span className="col-number">#</span>
                                            <span className="col-music">MÚSICA</span>
                                            <span className="col-artist">ARTISTA</span>
                                            <span className="col-visibility">STATUS</span>
                                            <span className="col-actions">AÇÕES</span>
                                        </div>

                                        {musicasFiltradas.map((musica, index) => {
                                            const idMusica =
                                                Number(musica.idMusica || musica.id);

                                            const nomeMusica =
                                                musica.nome ||
                                                musica.name ||
                                                "Música sem nome";

                                            const imagem =
                                                musica.urlImagem ||
                                                musica.UrlImagem ||
                                                musica.album?.urlImagem ||
                                                "";

                                            const estaProcessando =
                                                processando.has(idMusica);

                                            return (
                                                <article
                                                    className="favoritas-row"
                                                    key={idMusica || index}
                                                >
                                                    <span className="col-number">
                                                        {String(index + 1).padStart(2, "0")}
                                                    </span>

                                                    <div className="col-music">
                                                        <div className="favoritas-cover">
                                                            {imagem ? (
                                                                <img
                                                                    src={imagem}
                                                                    alt={nomeMusica}
                                                                />
                                                            ) : (
                                                                <span>♫</span>
                                                            )}
                                                        </div>

                                                        <div className="favoritas-music-info">
                                                            <strong title={nomeMusica}>
                                                                {nomeMusica}
                                                            </strong>

                                                            <small>
                                                                Música favorita
                                                            </small>
                                                        </div>
                                                    </div>

                                                    <span className="col-artist">
                                                        {obterArtistas(musica)}
                                                    </span>

                                                    <span className="col-visibility">
                                                        <span className="favorita-status">
                                                            <span></span>
                                                            Curtida
                                                        </span>
                                                    </span>

                                                    <div className="col-actions">
                                                        <button
                                                            type="button"
                                                            className="favorita-remove-button"
                                                            title="Remover dos favoritos"
                                                            disabled={estaProcessando}
                                                            onClick={() =>
                                                                removerCurtida(idMusica)
                                                            }
                                                        >
                                                            {estaProcessando
                                                                ? "..."
                                                                : "♡"}

                                                            <span>
                                                                {estaProcessando
                                                                    ? "Removendo"
                                                                    : "Remover"}
                                                            </span>
                                                        </button>
                                                    </div>
                                                </article>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                    </section>
                </div>
            </main>

            <MusicPlayer />
        </div>
    );
}

export default Favoritas;
