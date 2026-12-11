
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../../services/api";
import "./SideBar.css";

function Sidebar() {
    const [playlists, setPlaylists] = useState([]);
    const [carregando, setCarregando] = useState(true);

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

        window.addEventListener(
            "playlists-atualizadas",
            atualizarPlaylists
        );

        return () => {
            window.removeEventListener(
                "playlists-atualizadas",
                atualizarPlaylists
            );
        };
    }, []);

    const estaAtivo = (rota) => location.pathname === rota;

    return (
        <aside className="sidebar">

            <div className="sidebar-logo">
                <h2>JS<span>Music</span></h2>
            </div>

            <div className="sidebar-section">
                <p className="sidebar-title">MENU</p>

                <nav className="sidebar-nav">
                    <a
                        href="/Home"
                        className={`sidebar-link ${estaAtivo("/Home") ? "active" : ""}`}
                    >
                        <span>◉</span>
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
                        <span>☷</span>
                        Todas as playlists
                    </a>

                    <a
                        href="/Favoritas"
                        className={`sidebar-link ${estaAtivo("/Favoritas") ? "active" : ""}`}
                    >
                        <span>♡</span>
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
                                    {["♫", "◈", "♬", "✧"][index % 4]}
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
                    onClick={() => navigate("/Playlists")}
                >
                    <span>＋</span>
                    Criar playlist
                </button>
            </div>

            <div className="sidebar-footer">
                <span>♫</span>
                <p>Sua música, seu espaço.</p>
            </div>

        </aside>
    );
}

export default Sidebar;
