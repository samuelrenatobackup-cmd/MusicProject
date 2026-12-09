
using System.Collections.Generic;

namespace JSMusic.Models;

public partial class Musica
{
    public int IdMusica { get; set; }

    // Identificação no Spotify
    public string SpotifyId { get; set; } = null!;

    // Informações da música
    public string Nome { get; set; } = null!;

    public string? Artistas { get; set; }

    public string? Album { get; set; }

    public int DuracaoMs { get; set; }

    // Imagem fornecida pelo Spotify
    public string? UrlImagem { get; set; }

    // Áudio enviado pelo administrador ao Cloudinary
    public string? UrlAudio { get; set; }

    // Link da música no Spotify
    public string? SpotifyUrl { get; set; }

    public virtual ICollection<PlaylistMusica> PlaylistMusicas { get; set; } = new List<PlaylistMusica>();
}
