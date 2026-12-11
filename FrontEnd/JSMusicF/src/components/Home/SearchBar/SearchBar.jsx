
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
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
    const [menuPerfilAberto, setMenuPerfilAberto] = useState(false);

    const { selecionarMusica } = usePlayer();
    const { usuario, logout } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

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

    const tipoUsuario =
        usuario?.tipoUsuario ||
        usuario?.TipoUsuario ||
        "Usuário";

    const ehAdmin = tipoUsuario.toLowerCase() === "admin";

    useEffect(() => {
        async function carregarCadastradas() {
            try {
                const resposta = await api.get("/Musica");
                setCadastradas(resposta.data);
            } catch (error) {
                console.error("Erro ao carregar músicas cadastradas:", error);
            }
        }

        carregarCadastradas();
    }, []);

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

                const musicasComAudio = resposta.data.map((musicaSpotify) => {
                    const cadastrada = cadastradas.find(
                        (musica) =>
                            musica.spotifyId === musicaSpotify.spotifyId
                    );

                    return {
                        ...musicaSpotify,
                        idMusica: cadastrada?.idMusica ?? null,
                        urlAudio: cadastrada?.urlAudio ?? null
                    };
                });

                setResultados(musicasComAudio.slice(0, 3));

            } catch (error) {
                console.error("Erro ao pesquisar no Spotify:", error);

                if (ativo) {
                    setResultados([]);
                    setErro("Não foi possível pesquisar no Spotify.");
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

    async function sair() {
        try {
            await api.post("/Usuario/logout");
        } catch (error) {
            console.error("Erro ao encerrar sessão:", error);
        } finally {
            logout();
            navigate("/");
        }
    }

    function navegarPara(rota) {
        setMenuPerfilAberto(false);
        navigate(rota);
    }

    function abrirConfiguracoes() {
        setMenuPerfilAberto(false);

        if (location.pathname.toLowerCase() === "/configuracoes") {
            navigate("/Home");
            return;
        }

        navigate("/Configuracoes");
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

                {/* RESULTADOS */}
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

                        {!carregando && !erro && resultados.length === 0 && (
                            <p className="search-message">
                                Nenhuma música encontrada.
                            </p>
                        )}

                        {!carregando && !erro &&
                            resultados.map((musica) => {
                                const audioDisponivel = Boolean(musica.urlAudio);

                                return (
                                    <button
                                        type="button"
                                        key={musica.spotifyId}
                                        className={`search-result ${
                                            !audioDisponivel ? "unavailable" : ""
                                        }`}
                                        onClick={() => tocarMusica(musica)}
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

                <div className="profile-menu-container">

                    <button
                        type="button"
                        className={`user-profile ${
                            menuPerfilAberto ? "profile-active" : ""
                        }`}
                        onClick={() =>
                            setMenuPerfilAberto(!menuPerfilAberto)
                        }
                    >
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

                        <svg
                            className={`profile-chevron ${
                                menuPerfilAberto ? "rotated" : ""
                            }`}
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="m6 9 6 6 6-6" />
                        </svg>
                    </button>

                    {/* MENU DO PERFIL */}
                    {menuPerfilAberto && (
                        <div className="profile-dropdown">

                            <div className="profile-dropdown-header">
                                <strong>{nomeUsuario}</strong>
                                <span>
                                    {ehAdmin ? "Administrador" : "Usuário"}
                                </span>
                            </div>

                            {ehAdmin && (
                                <>
                                    <div className="profile-dropdown-divider" />

                                    <span className="profile-dropdown-label">
                                        ADMINISTRAÇÃO
                                    </span>

                                    <button
                                        type="button"
                                        className="profile-dropdown-item"
                                        onClick={() =>
                                            navegarPara("/GerenciarUsuarios")
                                        }
                                    >
                                        <svg viewBox="0 0 24 24">
                                            <circle cx="9" cy="8" r="4" />
                                            <path d="M2 21a7 7 0 0 1 14 0" />
                                            <path d="M19 8v6M22 11h-6" />
                                        </svg>
                                        Gerenciar usuários
                                    </button>

                                    <button
                                        type="button"
                                        className="profile-dropdown-item"
                                        onClick={() =>
                                            navegarPara("/GerenciarMusicas")
                                        }
                                    >
                                        <svg viewBox="0 0 24 24">
                                            <path d="M9 18V5l12-2v13" />
                                            <circle cx="6" cy="18" r="3" />
                                            <circle cx="18" cy="16" r="3" />
                                        </svg>
                                        Gerenciar músicas
                                    </button>
                                </>
                            )}

                            <div className="profile-dropdown-divider" />

                            <button
                                type="button"
                                className="profile-dropdown-item logout-item"
                                onClick={sair}
                            >
                                <svg viewBox="0 0 24 24">
                                    <path d="M10 17l5-5-5-5" />
                                    <path d="M15 12H3" />
                                    <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
                                </svg>
                                Sair da conta
                            </button>

                        </div>
                    )}
                </div>

                {/* BOTÃO DE CONFIGURAÇÕES */}
                <button
                    className="settings-button"
                    type="button"
                    aria-label={
                        location.pathname.toLowerCase() === "/configuracoes"
                            ? "Voltar para explorar"
                            : "Configurações"
                    }
                    title={
                        location.pathname.toLowerCase() === "/configuracoes"
                            ? "Voltar para explorar"
                            : "Configurações"
                    }
                    onClick={abrirConfiguracoes}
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
