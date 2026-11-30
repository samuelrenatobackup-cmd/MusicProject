
import AuthHeader from "../../components/Auth/AuthHeader";
import AuthFooter from "../../components/Auth/AuthFooter/AuthFooter";

import ArtistPresentation from "../../components/Artist/ArtistPresentation/ArtistPresentation";
import ArtistRequestForm from "../../components/Artist/ArtistRequest/ArtistRequestForm";

import "./TornarArtista.css";

function TornarArtista() {
    return (
        <main className="artist-page">

            <AuthHeader />

            <section className="artist-main">

                <ArtistPresentation />

                <ArtistRequestForm />

            </section>

            <AuthFooter />

        </main>
    );
}

export default TornarArtista;
