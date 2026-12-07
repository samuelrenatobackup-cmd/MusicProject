
import "./UserActions.css";

function UserActions({ ativo }) {
    return (
        <div className="user-actions">
            <button className="btn-user-status">
                {ativo ? "Desativar" : "Reativar"}
            </button>

            <button className="btn-user-delete">
                Excluir
            </button>
        </div>
    );
}

export default UserActions;
