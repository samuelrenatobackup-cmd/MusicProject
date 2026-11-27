
import "./SocialLogin.css";

function SocialLogin() {
    return (
        <div className="social-login">

            <div className="social-divider">
                <span></span>
                ou
                <span></span>
            </div>

            <div className="social-buttons">

                <button type="button">
                    <strong className="google-icon">G</strong>
                    Continuar com o Google
                </button>

                <button type="button">
                    <strong className="apple-icon">●</strong>
                    Continuar com a Apple
                </button>

                <button type="button">
                    <strong className="facebook-icon">f</strong>
                    Continuar com o Facebook
                </button>

            </div>

        </div>
    );
}

export default SocialLogin;
