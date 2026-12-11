
import AuthHeader from "../../components/Auth/AuthHeader";
import LoginForm from "../../components/Auth/LoginForm/LoginForm";
import AuthFooter from "../../components/Auth/AuthFooter/AuthFooter";

import "./Login.css";

function Login() {
    return (
        <main className="login-page">
            <AuthHeader />

            <section className="login-main">
                <LoginForm />
            </section>

            <AuthFooter />
        </main>
    );
}

export default Login;
