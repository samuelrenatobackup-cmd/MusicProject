
import { useEffect, useState } from "react";
import api from "../../../services/api";

import "./UserTable.css";
import UserRow from "../UserRow/UserRow";

function UserTable({ pesquisa }) {
    const [usuarios, setUsuarios] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    async function carregarUsuarios() {
        try {
            setErro("");
            const response = await api.get("/Usuario");
            setUsuarios(response.data);
        } catch (error) {
            console.error("Erro ao carregar usuários:", error);
            setErro("Não foi possível carregar os usuários.");
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarUsuarios();
    }, []);

    const usuariosFiltrados = usuarios.filter((usuario) => {
        const termo = (pesquisa || "").toLowerCase();

        return (
            String(usuario.idUsuario).includes(termo) ||
            (usuario.nome || "").toLowerCase().includes(termo) ||
            (usuario.email || "").toLowerCase().includes(termo) ||
            (usuario.tipoUsuario || "").toLowerCase().includes(termo) ||
            (usuario.ativo ? "ativo" : "desativado").includes(termo)
        );
    });

    return (
        <div className="user-table-container">
            <div className="user-table-header">
                <h2>Tabela de Usuários</h2>
                <span>{usuariosFiltrados.length} usuários</span>
            </div>

            {carregando ? (
                <p>Carregando usuários...</p>
            ) : erro ? (
                <p>{erro}</p>
            ) : (
                <div className="user-table-scroll">
                    <table className="user-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Nome</th>
                                <th>E-mail</th>
                                <th>Perfil</th>
                                <th>Status</th>
                                <th>Ações</th>
                            </tr>
                        </thead>

                        <tbody>
                            {usuariosFiltrados.map((usuario) => (
                                <UserRow
                                    key={usuario.idUsuario}
                                    usuario={{
                                        id: usuario.idUsuario,
                                        nome: usuario.nome,
                                        email: usuario.email,
                                        perfil: usuario.tipoUsuario,
                                        ativo: usuario.ativo
                                    }}
                                    onAtualizar={carregarUsuarios}
                                />
                            ))}

                            {usuariosFiltrados.length === 0 && (
                                <tr>
                                    <td colSpan="6">
                                        Nenhum usuário encontrado.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default UserTable;
