
import "./AuthFooter.css";

function AuthFooter() {
    return (
        <footer className="auth-footer">

            <div className="auth-footer-brand">
                <span>♫</span>

                <div>
                    <strong>JSMusic</strong>
                    <small>Sua música. Seu mundo.</small>
                </div>
            </div>

            <div className="auth-footer-links">
                <a href="#" onClick={(e) => e.preventDefault()}>
                    Privacidade
                </a>

                <span>•</span>

                <a href="#" onClick={(e) => e.preventDefault()}>
                    Termos de uso
                </a>
            </div>

        </footer>
    );
}

export default AuthFooter;
