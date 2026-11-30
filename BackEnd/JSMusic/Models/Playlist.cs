using System;
using System.Collections.Generic;

namespace JSMusic.Models;

public partial class Playlist
{
    public int IdPlaylist { get; set; }

    public int IdUsuario { get; set; }

    public string Nome { get; set; } = null!;

    public bool Publica { get; set; }

    public string TipoPlaylist { get; set; } = null!;

    public DateTime DataCriacao { get; set; }

    public virtual Usuario IdUsuarioNavigation { get; set; } = null!;

    public virtual ICollection<PlaylistMusica> PlaylistMusicas { get; set; } = new List<PlaylistMusica>();
}
