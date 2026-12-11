
import { useEffect, useState } from "react";

import AdminHeader from "../../components/GerenciarUsuarios/AdminHeader/AdminHeader";
import UserTable from "../../components/GerenciarUsuarios/UserTable/UserTable";

import api from "../../services/api";

import "./GerenciarUsuarios.css";

function GerenciarUsuarios() {
    const [pesquisa, setPesquisa] = useState("");
    const [usuarios, setUsuarios] = useState([]);
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        async function carregarResumo() {
            try {
                const response = await api.get("/Usuario");
                setUsuarios(response.data);
            } catch (error) {
                console.error("Erro ao carregar resumo:", error);
            } finally {
                setCarregando(false);
            }
        }

        carregarResumo();
    }, []);

    const totalUsuarios = usuarios.length;

    const totalAdmins = usuarios.filter(
        usuario => usuario.tipoUsuario === "Admin"
    ).length;

    const usuariosAtivos = usuarios.filter(
        usuario => usuario.ativo
    ).length;

    const usuariosDesativados = totalUsuarios - usuariosAtivos;

    const estatisticas = [
        {
            titulo: "Total de usuários",
            valor: totalUsuarios,
            descricao: "Contas cadastradas",
            icone: "♙",
            classe: "total"
        },
        {
            titulo: "Administradores",
            valor: totalAdmins,
            descricao: "Contas administrativas",
            icone: "♛",
            classe: "admins"
        },
        {
            titulo: "Usuários ativos",
            valor: usuariosAtivos,
            descricao: "Contas habilitadas",
            icone: "✓",
            classe: "ativos"
        },
        {
            titulo: "Desativados",
            valor: usuariosDesativados,
            descricao: "Contas suspensas",
            icone: "⊘",
            classe: "desativados"
        }
    ];

    return (
        <div className="gerenciar-usuarios">

            <AdminHeader
                pesquisa={pesquisa}
                onPesquisar={setPesquisa}
            />

            <main className="gerenciar-content">

                <section className="gerenciar-title">
                    <div>
                        <span className="gerenciar-eyebrow">
                            PAINEL ADMINISTRATIVO
                        </span>

                        <h1>Gerenciar Usuários</h1>

                        <p>
                            Gerencie contas, permissões e acompanhe os usuários
                            cadastrados na plataforma.
                        </p>
                    </div>

                    <div className="gerenciar-title-decoration">
                        <span>JS</span>
                        <div>
                            <strong>JSMusic</strong>
                            <small>Administration</small>
                        </div>
                    </div>
                </section>

                <section className="user-stats">

                    {estatisticas.map((item) => (
                        <article
                            className={`user-stat-card ${item.classe}`}
                            key={item.classe}
                        >
                            <div className="user-stat-top">
                                <span>{item.titulo}</span>
                                <div className="user-stat-icon">
                                    {item.icone}
                                </div>
                            </div>

                            <strong>
                                {carregando ? "—" : item.valor}
                            </strong>

                            <small>{item.descricao}</small>
                        </article>
                    ))}

                </section>

                <section className="gerenciar-list-section">
                    <div className="gerenciar-section-heading">
                        <div>
                            <span>CONTAS DA PLATAFORMA</span>
                            <h2>Todos os usuários</h2>
                        </div>

                        <div className="gerenciar-live">
                            <span></span>
                            Gerenciamento
                        </div>
                    </div>

                    <UserTable pesquisa={pesquisa} />
                </section>

            </main>
        </div>
    );
}

export default GerenciarUsuarios;
