
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import api from "../../../services/api";
import "./AdminHeader.css";

function AdminHeader({
    mostrarPesquisa = true,
    pesquisa = "",
    onPesquisar = () => {}
}) {
    const { usuario, logout } = useAuth();
    const navigate = useNavigate();

    const [menuAberto, setMenuAberto] = useState(false);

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

    function tratarErroImagem(event) {
        event.currentTarget.style.display = "none";

        const fallback = event.currentTarget.parentElement.querySelector(
            ".admin-avatar-fallback"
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

    return (
        <header className="admin-header">
            <div className="admin-header-left">
                <button
                    className="admin-back-button"
                    type="button"
                    onClick={() => navigate("/Home")}
                    title="Voltar para Home"
                    aria-label="Voltar para Home"
                >
                    <svg viewBox="0 0 24 24">
                        <path d="M19 12H5" />
                        <path d="m12 19-7-7 7-7" />
                    </svg>
                </button>

                {mostrarPesquisa && (
                    <div className="admin-search">
                        <svg viewBox="0 0 24 24">
                            <circle cx="11" cy="11" r="7" />
                            <path d="m20 20-4-4" />
                        </svg>

                        <input
                            type="text"
                            placeholder="Pesquisar usuários..."
                            value={pesquisa}
                            onChange={(e) => onPesquisar(e.target.value)}
                        />
                    </div>
                )}
            </div>

            <div className="admin-header-actions">
                <div className="admin-profile-container">
                    <button
                        type="button"
                        className={`admin-profile ${
                            menuAberto ? "profile-active" : ""
                        }`}
                        onClick={() => setMenuAberto(!menuAberto)}
                    >
                        <div className="admin-avatar">
                            {fotoUsuario && (
                                <img
                                    src={fotoUsuario}
                                    alt="Foto do usuário"
                                    onError={tratarErroImagem}
                                />
                            )}

                            <span
                                className="admin-avatar-fallback"
                                style={{
                                    display: fotoUsuario ? "none" : "flex"
                                }}
                            >
                                <svg viewBox="0 0 24 24">
                                    <circle cx="12" cy="8" r="4" />
                                    <path d="M5 21a7 7 0 0 1 14 0" />
                                </svg>
                            </span>
                        </div>

                        <span className="admin-user-name">
                            {nomeUsuario}
                        </span>

                        <svg
                            className={`admin-profile-chevron ${
                                menuAberto ? "rotated" : ""
                            }`}
                            viewBox="0 0 24 24"
                        >
                            <path d="m6 9 6 6 6-6" />
                        </svg>
                    </button>

                    {menuAberto && (
                        <div className="admin-profile-dropdown">
                            <div className="admin-dropdown-header">
                                <strong>{nomeUsuario}</strong>
                                <span>
                                    {tipoUsuario === "Admin"
                                        ? "Administrador"
                                        : "Usuário"}
                                </span>
                            </div>

                            <div className="admin-dropdown-divider" />

                            <button
                                type="button"
                                className="admin-dropdown-item"
                                onClick={() => {
                                    setMenuAberto(false);
                                    navigate("/Home");
                                }}
                            >
                                <svg viewBox="0 0 24 24">
                                    <path d="m3 10 9-7 9 7" />
                                    <path d="M5 9v12h14V9" />
                                    <path d="M9 21v-7h6v7" />
                                </svg>
                                Voltar para Home
                            </button>

                            <button
                                type="button"
                                className="admin-dropdown-item logout-item"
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
            </div>
        </header>
    );
}

export default AdminHeader;
