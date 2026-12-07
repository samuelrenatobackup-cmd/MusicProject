
import "./UserRow.css";
import UserActions from "../UserActions/UserActions";

function UserRow({ usuario, onAtualizar }) {
    return (
        <tr className="user-row">
            <td>{usuario.id}</td>

            <td className="user-name">
                {usuario.nome}
            </td>

            <td>{usuario.email}</td>

            <td>
                <span className={`user-profile ${usuario.perfil === "Admin" ? "admin" : "user"}`}>
                    {usuario.perfil}
                </span>
            </td>

            <td>
                <span className={`user-status ${usuario.ativo ? "active" : "inactive"}`}>
                    {usuario.ativo ? "Ativo" : "Desativado"}
                </span>
            </td>

            <td>
                <UserActions
                    id={usuario.id}
                    ativo={usuario.ativo}
                    onAtualizar={onAtualizar}
                />
            </td>
        </tr>
    );
}

export default UserRow;
