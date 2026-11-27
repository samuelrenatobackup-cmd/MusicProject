
import "./SideBar.css";
function Sidebar() {
    return (
        <aside className="sidebar">

            <div className="sidebar-logo">
                <h2>JS<span>Music</span></h2>
            </div>

            <div className="sidebar-section">
                <p className="sidebar-title">MENU</p>

                <nav className="sidebar-nav">
                    <a href="#" className="sidebar-link active">
                        <span>◉</span>
                        Explorar
                    </a>

                    <a href="#" className="sidebar-link">
                        <span>▣</span>
                        Álbuns
                    </a>

                    <a href="#" className="sidebar-link">
                        <span>♫</span>
                        Gêneros
                    </a>

                    <a href="#" className="sidebar-link">
                        <span>♙</span>
                        Artistas
                    </a>
                </nav>
            </div>

            <div className="sidebar-section">
                <p className="sidebar-title">BIBLIOTECA</p>

                <nav className="sidebar-nav">
                    <a href="#" className="sidebar-link">
                        <span>◷</span>
                        Recentes
                    </a>

                    <a href="#" className="sidebar-link">
                        <span>☷</span>
                        Playlists
                    </a>

                    <a href="#" className="sidebar-link">
                        <span>♡</span>
                        Favoritas
                    </a>
                </nav>
            </div>

            <div className="sidebar-section">
                <p className="sidebar-title">PLAYLISTS</p>

                <nav className="sidebar-nav">
                    <a href="#" className="sidebar-link">
                        <span className="playlist-dot pink"></span>
                        Metalcore
                    </a>

                    <a href="#" className="sidebar-link">
                        <span className="playlist-dot purple"></span>
                        Disco
                    </a>

                    <a href="#" className="sidebar-link">
                        <span className="playlist-dot pink"></span>
                        Jazz
                    </a>
                </nav>

                <button className="create-playlist">
                    + Criar Playlist
                </button>
            </div>

        </aside>
    );
}

export default Sidebar;

