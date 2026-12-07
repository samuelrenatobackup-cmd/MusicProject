
using System.Collections.Generic;

namespace JSMusic.Models;

public partial class Musica
{
    public int IdMusica { get; set; }

    public string SpotifyId { get; set; } = null!;

    public string Nome { get; set; } = null!;

    public virtual ICollection<PlaylistMusica> PlaylistMusicas { get; set; } = new List<PlaylistMusica>();
}
