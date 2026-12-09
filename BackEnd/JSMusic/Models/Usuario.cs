
using System;
using System.Collections.Generic;

namespace JSMusic.Models;

public partial class Usuario
{
    public int IdUsuario { get; set; }

    public string Nome { get; set; } = null!;

    public string Email { get; set; } = null!;

    public string Senha { get; set; } = null!;
    public bool PreferenciasConfiguradas { get; set; }
    public string TipoUsuario { get; set; } = null!;

    public bool Ativo { get; set; }

    public string? UrlImagem { get; set; }

    // Um usuário pode possuir várias playlists
    public virtual ICollection<Playlist> Playlists { get; set; }
        = new List<Playlist>();

    // Seguidores
    public virtual ICollection<UsuarioSeguidor> UsuarioSeguidorIdSeguidorNavigations { get; set; }
        = new List<UsuarioSeguidor>();

    public virtual ICollection<UsuarioSeguidor> UsuarioSeguidorIdUsuarioNavigations { get; set; }
        = new List<UsuarioSeguidor>();
    public string? SpotifyId { get; set; }

    public string? SpotifyAccessToken { get; set; }

    public string? SpotifyRefreshToken { get; set; }

    public DateTime? SpotifyTokenExpiraEm { get; set; }
}
