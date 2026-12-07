
import "./UserTable.css";
import UserRow from "../UserRow/UserRow";

function UserTable() {

    // Dados fictícios para desenvolver o visual
    const usuarios = [
        {
            id: 1,
            nome: "Samuel Renato",
            email: "samuel@email.com",
            perfil: "Admin",
            ativo: true
        },
        {
            id: 2,
            nome: "João Silva",
            email: "joao@email.com",
            perfil: "Usuário",
            ativo: true
        },
        {
            id: 3,
            nome: "Maria Oliveira",
            email: "maria@email.com",
            perfil: "Usuário",
            ativo: false
        },
        {
            id: 4,
            nome: "Pedro Santos",
            email: "pedro@email.com",
            perfil: "Usuário",
            ativo: true
        }
    ];

    return (
        <div className="user-table-container">

            <div className="user-table-header">
                <h2>Tabela de Usuários</h2>
                <span>{usuarios.length} usuários</span>
            </div>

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
                        {usuarios.map((usuario) => (
                            <UserRow
                                key={usuario.id}
                                usuario={usuario}
                            />
                        ))}
                    </tbody>

                </table>
            </div>

        </div>
    );
}

export default UserTable;
