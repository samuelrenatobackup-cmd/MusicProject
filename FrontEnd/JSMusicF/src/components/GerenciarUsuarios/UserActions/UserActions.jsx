
import api from "../../../services/api";
import "./UserActions.css";

function UserActions({ id, ativo, onAtualizar }) {

    async function alterarStatus() {
        try {
            await api.put(`/Usuario/${id}/status`, {
                ativo: !ativo
            });

            onAtualizar();
        } catch (error) {
            console.error("Erro ao alterar status:", error);
            alert("Não foi possível alterar o status do usuário.");
        }
    }

    async function excluirUsuario() {
        const confirmar = window.confirm(
            "Tem certeza que deseja excluir este usuário?"
        );

        if (!confirmar) return;

        try {
            await api.delete(`/Usuario/${id}`);

            onAtualizar();
        } catch (error) {
            console.error("Erro ao excluir usuário:", error);
            alert("Não foi possível excluir o usuário.");
        }
    }

    return (
        <div className="user-actions">
            <button
                className="btn-user-status"
                onClick={alterarStatus}
            >
                {ativo ? "Desativar" : "Reativar"}
            </button>

            <button
                className="btn-user-delete"
                onClick={excluirUsuario}
            >
                Excluir
            </button>
        </div>
    );
}

export default UserActions;
