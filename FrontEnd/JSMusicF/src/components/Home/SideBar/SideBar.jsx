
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
                    <a href="/Home" className="sidebar-link active">
                        <span>◉</span>
                        Explorar
                    </a>
                </nav>
            </div>

            <div className="sidebar-section">
                <p className="sidebar-title">BIBLIOTECA</p>

                <nav className="sidebar-nav">
                    <a href="/Playlists" className="sidebar-link">
                        <span>☷</span>
                        Playlists
                    </a>

                    <a href="/Favoritas" className="sidebar-link">
                        <span>♡</span>
                        Favoritas
                    </a>
                </nav>
            </div>

            <div className="sidebar-section">
                <p className="sidebar-title">PLAYLISTS</p>

                <nav className="sidebar-nav">
                    {/* As playlists do usuário entrarão aqui futuramente */}
                </nav>

                <button className="create-playlist">
                    + Criar Playlist
                </button>
            </div>

        </aside>
    );
}

export default Sidebar;
