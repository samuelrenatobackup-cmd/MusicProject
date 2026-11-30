using System;
using System.Collections.Generic;

namespace JSMusic.Models;

public partial class Musica
{
    public int IdMusica { get; set; }

    public string Nome { get; set; } = null!;

    public int Duracao { get; set; }

    public string UrlAudio { get; set; } = null!;

    public string? UrlImagem { get; set; }

    public long NumeroCurtidas { get; set; }

    public long NumeroVisualizacoes { get; set; }

    public virtual ICollection<PlaylistMusica> PlaylistMusicas { get; set; } = new List<PlaylistMusica>();

    public virtual ICollection<Album> IdAlbums { get; set; } = new List<Album>();

    public virtual ICollection<Artistum> IdArtista { get; set; } = new List<Artistum>();

    public virtual ICollection<Genero> IdGeneros { get; set; } = new List<Genero>();
}
