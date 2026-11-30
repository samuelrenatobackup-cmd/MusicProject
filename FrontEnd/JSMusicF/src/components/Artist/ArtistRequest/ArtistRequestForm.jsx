
import { useState } from "react";
import "./ArtistRequestForm.css";

function ArtistRequestForm() {

    const [artistName, setArtistName] = useState("");
    const [bio, setBio] = useState("");
    const [genre, setGenre] = useState("");
    const [socialMedia, setSocialMedia] = useState("");
    const [profileImage, setProfileImage] = useState(null);

    function handleSubmit(e) {
        e.preventDefault();

        console.log({
            artistName,
            bio,
            genre,
            socialMedia,
            profileImage
        });
    }

    return (
        <div className="artist-form-card">

            <div className="artist-form-header">
                <h2>Torne-se um artista</h2>
                <p>
                    Preencha seus dados para solicitar seu perfil artístico.
                </p>
            </div>

            <form onSubmit={handleSubmit}>

                <div className="artist-form-field">
                    <label>Nome artístico</label>

                    <input
                        type="text"
                        placeholder="Ex: Samuel Music"
                        value={artistName}
                        onChange={(e) => setArtistName(e.target.value)}
                        required
                    />
                </div>

                <div className="artist-form-field">
                    <label>Biografia</label>

                    <textarea
                        placeholder="Conte um pouco sobre você e sua trajetória musical..."
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        maxLength={500}
                        required
                    />

                    <small>{bio.length}/500 caracteres</small>
                </div>

                <div className="artist-form-field">
                    <label>Gênero musical</label>

                    <select
                        value={genre}
                        onChange={(e) => setGenre(e.target.value)}
                        required
                    >
                        <option value="">Selecione seu estilo musical</option>
                        <option value="Rock">Rock</option>
                        <option value="Pop">Pop</option>
                        <option value="Gospel">Gospel</option>
                        <option value="Rap">Rap</option>
                        <option value="Eletrônica">Eletrônica</option>
                        <option value="MPB">MPB</option>
                        <option value="Sertanejo">Sertanejo</option>
                        <option value="Outro">Outro</option>
                    </select>
                </div>

                <div className="artist-form-field">
                    <label>Instagram ou outra rede social</label>

                    <input
                        type="url"
                        placeholder="https://..."
                        value={socialMedia}
                        onChange={(e) => setSocialMedia(e.target.value)}
                    />
                </div>

                <div className="artist-form-field">
                    <label>Foto de perfil artístico</label>

                    <label className="artist-upload">

                        <input
                            type="file"
                            accept="image/png, image/jpeg, image/webp"
                            onChange={(e) =>
                                setProfileImage(e.target.files[0] || null)
                            }
                            required
                        />

                        <span className="artist-upload-icon">＋</span>

                        <strong>
                            {profileImage
                                ? profileImage.name
                                : "Enviar imagem"
                            }
                        </strong>

                        <small>PNG, JPG ou WEBP</small>

                    </label>
                </div>

                <div className="artist-review-info">
                    <span>ⓘ</span>

                    <div>
                        <strong>Análise da solicitação</strong>

                        <p>
                            Sua solicitação será enviada para análise da
                            equipe JSMusic. Após a aprovação, você poderá
                            acessar os recursos de artista.
                        </p>
                    </div>
                </div>

                <button type="submit" className="artist-submit-button">
                    Enviar solicitação
                    <span>›</span>
                </button>

            </form>

        </div>
    );
}

export default ArtistRequestForm;
