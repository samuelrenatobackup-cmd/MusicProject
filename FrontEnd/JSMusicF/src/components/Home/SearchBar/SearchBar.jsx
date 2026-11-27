
import "./SearchBar.css";

function SearchBar() {
    return (
        <header className="searchbar">

            <div className="searchbar-input">
                <span className="search-icon">⌕</span>

                <input
                    type="text"
                    placeholder="Pesquisar músicas, artistas, álbuns..."
                />
            </div>

            <div className="searchbar-actions">

                <button className="notification-button">
                    ♧
                </button>

                <div className="user-profile">
                    <div className="user-avatar">
                        S
                    </div>

                    <div className="user-info">
                        <span className="user-name">Samuel</span>
                        <span className="user-role">Administrador</span>
                    </div>
                </div>

            </div>

        </header>
    );
}

export default SearchBar;
