
namespace JSMusic.DTOs;

public class PlaylistDTO
{
    public int IdPlaylist { get; set; }
    public int IdUsuario { get; set; }

    public string? Nome { get; set; }
    public bool Publica { get; set; }

    public string? TipoPlaylist { get; set; }
    public DateTime? DataCriacao { get; set; }

    public int? IdMusica { get; set; }
    public DateTime? DataAdicao { get; set; }
    public int? Posicao { get; set; }
}
