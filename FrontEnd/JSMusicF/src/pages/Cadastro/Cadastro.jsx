
import AuthHeader from "../../components/Auth/AuthHeader";
import CadastroForm from "../../components/Auth/CadastroForm/CadastroForm";
import AuthFooter from "../../components/Auth/AuthFooter/AuthFooter";

import "./Cadastro.css";

function Cadastro() {
    return (
        <main className="cadastro-page">

            <AuthHeader mode="register" />

            <section className="cadastro-main">
                <CadastroForm />
            </section>

            <AuthFooter />

        </main>
    );
}

export default Cadastro;
