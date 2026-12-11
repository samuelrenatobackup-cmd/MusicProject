
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../../services/api";
import "./SideBar.css";

function Icon({ name, size = 19 }) {
    const icons = {
        home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9" /><path d="M9 20v-7h6v7" /></>,
        playlist: <><path d="M4 6h16M4 12h16M4 18h10" /><path d="M18 15v6l4-3-4-3Z" /></>,
        heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
        music: <><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></>,
        plus: <><path d="M12 5v14M5 12h14" /></>,
        close: <><path d="m18 6-12 12M6 6l12 12" /></>,
        menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    };

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {icons[name]}
        </svg>
    );
}

function Sidebar() {
    const [playlists, setPlaylists] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [menuAberto, setMenuAberto] = useState(false);

    const location = useLocation();
    const navigate = useNavigate();

    async function carregarPlaylists() {
        try {
            const resposta = await api.get("/Playlist");
            setPlaylists(resposta.data || []);
        } catch (error) {
            console.error("Erro ao carregar playlists:", error);
            setPlaylists([]);
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarPlaylists();

        const atualizarPlaylists = () => carregarPlaylists();

        window.addEventListener("playlists-atualizadas", atualizarPlaylists);

        return () => {
            window.removeEventListener("playlists-atualizadas", atualizarPlaylists);
        };
    }, []);

    useEffect(() => {
        setMenuAberto(false);
    }, [location.pathname]);

    useEffect(() => {
        document.body.style.overflow = menuAberto ? "hidden" : "";

        return () => {
            document.body.style.overflow = "";
        };
    }, [menuAberto]);

    const estaAtivo = (rota) => location.pathname === rota;

    function navegar(rota) {
        navigate(rota);
        setMenuAberto(false);
    }

    return (
        <>
            {/* BARRA SUPERIOR MOBILE */}
            <header className="mobile-header">
                <button
                    className="mobile-menu-button"
                    onClick={() => setMenuAberto(true)}
                    aria-label="Abrir menu"
                >
                    <Icon name="menu" size={23} />
                </button>

                <h2 className="mobile-logo">
                    JS<span>Music</span>
                </h2>

                <div className="mobile-header-decoration">
                    <Icon name="music" size={21} />
                </div>
            </header>

            {/* FUNDO DO MENU MOBILE */}
            <div
                className={`sidebar-overlay ${menuAberto ? "visible" : ""}`}
                onClick={() => setMenuAberto(false)}
            />

            {/* SIDEBAR */}
            <aside className={`sidebar ${menuAberto ? "sidebar-open" : ""}`}>

                <div className="sidebar-logo">
                    <h2>JS<span>Music</span></h2>

                    <button
                        className="sidebar-close"
                        onClick={() => setMenuAberto(false)}
                        aria-label="Fechar menu"
                    >
                        <Icon name="close" size={21} />
                    </button>
                </div>

                <div className="sidebar-section">
                    <p className="sidebar-title">MENU</p>

                    <nav className="sidebar-nav">
                        <a
                            href="/Home"
                            className={`sidebar-link ${estaAtivo("/Home") ? "active" : ""}`}
                        >
                            <Icon name="home" />
                            Explorar
                        </a>
                    </nav>
                </div>

                <div className="sidebar-section">
                    <p className="sidebar-title">SUA BIBLIOTECA</p>

                    <nav className="sidebar-nav">
                        <a
                            href="/Playlists"
                            className={`sidebar-link ${estaAtivo("/Playlists") ? "active" : ""}`}
                        >
                            <Icon name="playlist" />
                            Todas as playlists
                        </a>

                        <a
                            href="/Favoritas"
                            className={`sidebar-link ${estaAtivo("/Favoritas") ? "active" : ""}`}
                        >
                            <Icon name="heart" />
                            Músicas curtidas
                        </a>
                    </nav>
                </div>

                <div className="sidebar-section sidebar-playlists-section">
                    <div className="sidebar-playlists-header">
                        <p className="sidebar-title">SUAS PLAYLISTS</p>
                        <span>{playlists.length}</span>
                    </div>

                    <nav className="sidebar-nav sidebar-playlists-list">
                        {carregando ? (
                            <p className="sidebar-playlist-message">
                                Carregando...
                            </p>
                        ) : playlists.length > 0 ? (
                            playlists.map((playlist, index) => (
                                <a
                                    href="/Playlists"
                                    className="sidebar-playlist-link"
                                    key={playlist.idPlaylist || playlist.id || index}
                                    title={playlist.nome}
                                >
                                    <span className="sidebar-playlist-icon">
                                        <Icon name="music" size={17} />
                                    </span>

                                    <span className="sidebar-playlist-name">
                                        {playlist.nome}
                                    </span>
                                </a>
                            ))
                        ) : (
                            <p className="sidebar-playlist-message">
                                Nenhuma playlist criada ainda.
                            </p>
                        )}
                    </nav>

                    <button
                        className="create-playlist"
                        onClick={() => navegar("/Playlists")}
                    >
                        <Icon name="plus" size={18} />
                        Criar playlist
                    </button>
                </div>

                <div className="sidebar-footer">
                    <Icon name="music" size={18} />
                    <p>Sua música, seu espaço.</p>
                </div>
            </aside>
        </>
    );
}

export default Sidebar;
