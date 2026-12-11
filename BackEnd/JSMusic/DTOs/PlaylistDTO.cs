
namespace JSMusic.DTOs;

public class PlaylistDTO
{
    // Dados da playlist
    public int IdPlaylist { get; set; }
    public int IdUsuario { get; set; }

    public string? Nome { get; set; }
    public bool Publica { get; set; }

    public string? TipoPlaylist { get; set; }
    public DateTime? DataCriacao { get; set; }

    // Dados da música
    public int? IdMusica { get; set; }

    public string? NomeMusica { get; set; }
    public string? Artistas { get; set; }
    public string? Album { get; set; }

    public int? DuracaoMs { get; set; }

    public string? UrlImagem { get; set; }
    public string? UrlAudio { get; set; }
    public string? SpotifyUrl { get; set; }

    // Informações da música na playlist
    public DateTime? DataAdicao { get; set; }
    public int? Posicao { get; set; }
}
