
import "./AdminHeader.css";

function AdminHeader() {
    return (
        <header className="admin-header">

            <div className="admin-search">
                <span>⌕</span>
                <input
                    type="text"
                    placeholder="Pesquisar músicas pelo nome..."
                />
            </div>

            <div className="admin-header-actions">

                <span className="admin-badge">
                    Admin
                </span>

                <span className="admin-user-name">
                    Samuel Renato
                </span>

                <button className="admin-logout">
                    Sair
                </button>

            </div>

        </header>
    );
}

export default AdminHeader;
