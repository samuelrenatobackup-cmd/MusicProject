import AdminHeader from "../../components/GerenciarUsuarios/AdminHeader/AdminHeader";
import "./GerenciarUsuarios.css";

import UserTable from "../../components/GerenciarUsuarios/UserTable/UserTable";
function GerenciarUsuarios() {
    return (
        <div className="gerenciar-usuarios">

            <AdminHeader />

            <main className="gerenciar-content">

                <div className="gerenciar-title">
                    <h1>Gerenciar Usuários</h1>
                    <p>
                        Controle de acesso e gerenciamento de contas dos usuários
                    </p>
                </div>

                <UserTable />

            </main>

        </div>
    );
}
export default GerenciarUsuarios;
