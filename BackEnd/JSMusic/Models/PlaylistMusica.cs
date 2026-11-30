using System;
using System.Collections.Generic;

namespace JSMusic.Models;

public partial class PlaylistMusica
{
    public int IdPlaylist { get; set; }

    public int IdMusica { get; set; }

    public DateTime DataAdicao { get; set; }

    public int? Posicao { get; set; }

    public virtual Musica IdMusicaNavigation { get; set; } = null!;

    public virtual Playlist IdPlaylistNavigation { get; set; } = null!;
}
