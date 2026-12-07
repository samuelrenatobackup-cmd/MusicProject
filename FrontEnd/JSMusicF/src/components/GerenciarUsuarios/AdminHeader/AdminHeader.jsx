
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import api from "../../../services/api";
import "./AdminHeader.css";

function AdminHeader({ pesquisa, onPesquisar }) {
    const { usuario, logout } = useAuth();
    const navigate = useNavigate();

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

    return (
        <header className="admin-header">
            <div className="admin-search">
                <span>⌕</span>
                <input
                    type="text"
                    placeholder="Pesquisar Usuários..."
                    value={pesquisa}
                    onChange={(e) => onPesquisar(e.target.value)}
                />
            </div>

            <div className="admin-header-actions">
                <span className="admin-badge">
                    {usuario?.tipoUsuario || "Usuário"}
                </span>

                <span className="admin-user-name">
                    {usuario?.nome || "Usuário"}
                </span>

                <button className="admin-logout" onClick={sair}>
                    Sair
                </button>
            </div>
        </header>
    );
}

export default AdminHeader;
