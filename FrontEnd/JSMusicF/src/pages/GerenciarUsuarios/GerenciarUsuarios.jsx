
import { useState } from "react";

import AdminHeader from "../../components/GerenciarUsuarios/AdminHeader/AdminHeader";
import UserTable from "../../components/GerenciarUsuarios/UserTable/UserTable";

import "./GerenciarUsuarios.css";

function GerenciarUsuarios() {
    const [pesquisa, setPesquisa] = useState("");

    return (
        <div className="gerenciar-usuarios">

            <AdminHeader
                pesquisa={pesquisa}
                onPesquisar={setPesquisa}
            />

            <main className="gerenciar-content">

                <div className="gerenciar-title">
                    <h1>Gerenciar Usuários</h1>
                    <p>
                        Controle de acesso e gerenciamento de contas dos usuários
                    </p>
                </div>

                <UserTable pesquisa={pesquisa} />

            </main>

        </div>
    );
}

export default GerenciarUsuarios;
