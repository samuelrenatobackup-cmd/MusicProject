
namespace JSMusic.DTOs.IndicacaoMusica;

public class IndicacaoMusicaRespostaDTO
{
    public int IdIndicacao { get; set; }

    public string SpotifyId { get; set; } = null!;

    public string Nome { get; set; } = null!;

    public string? Artistas { get; set; }

    public string? Album { get; set; }

    public int DuracaoMs { get; set; }

    public string? UrlImagem { get; set; }

    public string? SpotifyUrl { get; set; }

    public int IdUsuario { get; set; }

    public string NomeUsuario { get; set; } = null!;

    public DateTime DataIndicacao { get; set; }

    public string Status { get; set; } = null!;
}
