
import "./ArtistPresentation.css";

function ArtistPresentation() {
    return (
        <section className="artist-presentation">

            <span className="artist-badge">
                ♫ JSMUSIC ARTISTS
            </span>

            <div className="artist-presentation-content">

                <h1>
                    Sua música merece ser
                    <span> ouvida.</span>
                </h1>

                <p className="artist-description">
                    Compartilhe seu talento, publique suas músicas
                    e construa sua presença na comunidade JSMusic.
                </p>

                <div className="artist-benefits">

                    <div className="artist-benefit">
                        <span className="artist-benefit-icon">♫</span>

                        <div>
                            <h3>Publique suas músicas</h3>
                            <p>Compartilhe seus trabalhos com o mundo.</p>
                        </div>
                    </div>

                    <div className="artist-benefit">
                        <span className="artist-benefit-icon">♙</span>

                        <div>
                            <h3>Tenha seu perfil artístico</h3>
                            <p>Construa sua própria identidade musical.</p>
                        </div>
                    </div>

                    <div className="artist-benefit">
                        <span className="artist-benefit-icon">♧</span>

                        <div>
                            <h3>Alcance novos ouvintes</h3>
                            <p>Conecte-se com pessoas que amam música.</p>
                        </div>
                    </div>

                </div>

            </div>

            <div className="artist-presentation-footer">
                <span>JSMusic</span>
                <p>Seu talento. Sua identidade. Seu espaço.</p>
            </div>

        </section>
    );
}

export default ArtistPresentation;
