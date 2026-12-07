
import "./UserRow.css";
import UserActions from "../UserActions/UserActions";

function UserRow({ usuario }) {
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
                <UserActions ativo={usuario.ativo} />
            </td>
        </tr>
    );
}

export default UserRow;
