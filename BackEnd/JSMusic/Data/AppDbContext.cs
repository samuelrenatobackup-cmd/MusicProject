
using System;
using System.Collections.Generic;
using JSMusic.Models;
using Microsoft.EntityFrameworkCore;

namespace JSMusic.Data;

public partial class AppDbContext : DbContext
{
    public AppDbContext()
    {
    }

    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public virtual DbSet<Album> Albums { get; set; }
    public virtual DbSet<Artistum> Artista { get; set; }
    public virtual DbSet<Genero> Generos { get; set; }
    public virtual DbSet<Musica> Musicas { get; set; }
    public virtual DbSet<Playlist> Playlists { get; set; }
    public virtual DbSet<PlaylistMusica> PlaylistMusicas { get; set; }
    public virtual DbSet<Usuario> Usuarios { get; set; }
    public virtual DbSet<UsuarioSeguidor> UsuarioSeguidors { get; set; }

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        => optionsBuilder.UseSqlServer(
            "Server=(localdb)\\MSSQLLocalDB;Database=JSMusic;Trusted_Connection=True;TrustServerCertificate=True;");

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Album>(entity =>
        {
            entity.HasKey(e => e.IdAlbum)
                .HasName("PK__Album__BF9C2A2213C0D809");

            entity.ToTable("Album");

            entity.Property(e => e.Nome)
                .HasMaxLength(100)
                .IsUnicode(false);

            entity.HasMany(d => d.IdArtista).WithMany(p => p.IdAlbums)
                .UsingEntity<Dictionary<string, object>>(
                    "ArtistaAlbum",
                    r => r.HasOne<Artistum>().WithMany()
                        .HasForeignKey("IdArtista")
                        .OnDelete(DeleteBehavior.ClientSetNull)
                        .HasConstraintName("FK__ArtistaAl__IdArt__59063A47"),
                    l => l.HasOne<Album>().WithMany()
                        .HasForeignKey("IdAlbum")
                        .OnDelete(DeleteBehavior.ClientSetNull)
                        .HasConstraintName("FK__ArtistaAl__IdAlb__5812160E"),
                    j =>
                    {
                        j.HasKey("IdAlbum", "IdArtista")
                            .HasName("PK__ArtistaA__FF3EEBB0A481317F");

                        j.ToTable("ArtistaAlbum");
                    });

            entity.HasMany(d => d.IdMusicas).WithMany(p => p.IdAlbums)
                .UsingEntity<Dictionary<string, object>>(
                    "AlbumMusica",
                    r => r.HasOne<Musica>().WithMany()
                        .HasForeignKey("IdMusica")
                        .OnDelete(DeleteBehavior.ClientSetNull)
                        .HasConstraintName("FK__AlbumMusi__IdMus__5CD6CB2B"),
                    l => l.HasOne<Album>().WithMany()
                        .HasForeignKey("IdAlbum")
                        .OnDelete(DeleteBehavior.ClientSetNull)
                        .HasConstraintName("FK__AlbumMusi__IdAlb__5BE2A6F2"),
                    j =>
                    {
                        j.HasKey("IdAlbum", "IdMusica")
                            .HasName("PK__AlbumMus__D09E40E848E66338");

                        j.ToTable("AlbumMusica");
                    });
        });

        modelBuilder.Entity<Artistum>(entity =>
        {
            entity.HasKey(e => e.IdArtista)
                .HasName("PK__Artista__0A2C1925D84AC417");

            entity.HasIndex(e => e.IdUsuario,
                "UQ__Artista__5B65BF96D05B0CB8")
                .IsUnique();

            entity.HasOne(d => d.IdUsuarioNavigation)
                .WithOne(p => p.Artistum)
                .HasForeignKey<Artistum>(d => d.IdUsuario)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Artista__IdUsuar__4F7CD00D");
        });

        modelBuilder.Entity<Genero>(entity =>
        {
            entity.HasKey(e => e.IdGenero)
                .HasName("PK__Genero__0F834988B4062F56");

            entity.ToTable("Genero");

            entity.Property(e => e.Nome)
                .HasMaxLength(100)
                .IsUnicode(false);

            entity.HasMany(d => d.IdMusicas).WithMany(p => p.IdGeneros)
                .UsingEntity<Dictionary<string, object>>(
                    "MusicaGenero",
                    r => r.HasOne<Musica>().WithMany()
                        .HasForeignKey("IdMusica")
                        .OnDelete(DeleteBehavior.ClientSetNull)
                        .HasConstraintName("FK__MusicaGen__IdMus__6477ECF3"),
                    l => l.HasOne<Genero>().WithMany()
                        .HasForeignKey("IdGenero")
                        .OnDelete(DeleteBehavior.ClientSetNull)
                        .HasConstraintName("FK__MusicaGen__IdGen__6383C8BA"),
                    j =>
                    {
                        j.HasKey("IdGenero", "IdMusica")
                            .HasName("PK__MusicaGe__6081234285603831");

                        j.ToTable("MusicaGenero");
                    });
        });

        modelBuilder.Entity<Musica>(entity =>
        {
            entity.HasKey(e => e.IdMusica)
                .HasName("PK__Musica__F026ACA7E47E078C");

            entity.ToTable("Musica");

            entity.Property(e => e.Nome)
                .HasMaxLength(100)
                .IsUnicode(false);

            entity.Property(e => e.UrlAudio)
                .HasMaxLength(500)
                .IsUnicode(false);

            entity.Property(e => e.UrlImagem)
                .HasMaxLength(500)
                .IsUnicode(false);

            entity.HasMany(d => d.IdArtista).WithMany(p => p.IdMusicas)
                .UsingEntity<Dictionary<string, object>>(
                    "ArtistaMusica",
                    r => r.HasOne<Artistum>().WithMany()
                        .HasForeignKey("IdArtista")
                        .OnDelete(DeleteBehavior.ClientSetNull)
                        .HasConstraintName("FK__ArtistaMu__IdArt__60A75C0F"),
                    l => l.HasOne<Musica>().WithMany()
                        .HasForeignKey("IdMusica")
                        .OnDelete(DeleteBehavior.ClientSetNull)
                        .HasConstraintName("FK__ArtistaMu__IdMus__5FB337D6"),
                    j =>
                    {
                        j.HasKey("IdMusica", "IdArtista")
                            .HasName("PK__ArtistaM__B0846D35C6AE386C");

                        j.ToTable("ArtistaMusica");
                    });
        });

        modelBuilder.Entity<Playlist>(entity =>
        {
            entity.HasKey(e => e.IdPlaylist)
                .HasName("PK__Playlist__72ACF23B8A295A61");

            entity.ToTable("Playlist");

            entity.HasIndex(e => e.IdUsuario, "UX_Playlist_Curtidas")
                .IsUnique()
                .HasFilter("([TipoPlaylist]='Curtidas')");

            entity.Property(e => e.DataCriacao)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime");

            entity.Property(e => e.Nome)
                .HasMaxLength(100)
                .IsUnicode(false);

            entity.Property(e => e.TipoPlaylist)
                .HasMaxLength(20)
                .IsUnicode(false);

            entity.HasOne(d => d.IdUsuarioNavigation)
    .WithMany(p => p.Playlists)
    .HasForeignKey(d => d.IdUsuario)
    .OnDelete(DeleteBehavior.ClientSetNull)
    .HasConstraintName("FK__Playlist__IdUsua__7A672E12");
        });

        modelBuilder.Entity<PlaylistMusica>(entity =>
        {
            entity.HasKey(e => new { e.IdPlaylist, e.IdMusica })
                .HasName("PK__Playlist__1DAE98F1DA2D8156");

            entity.ToTable("PlaylistMusica");

            entity.Property(e => e.DataAdicao)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime");

            entity.HasOne(d => d.IdMusicaNavigation)
                .WithMany(p => p.PlaylistMusicas)
                .HasForeignKey(d => d.IdMusica)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__PlaylistM__IdMus__04E4BC85");

            entity.HasOne(d => d.IdPlaylistNavigation)
                .WithMany(p => p.PlaylistMusicas)
                .HasForeignKey(d => d.IdPlaylist)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__PlaylistM__IdPla__03F0984C");
        });

        modelBuilder.Entity<Usuario>(entity =>
        {
            entity.HasKey(e => e.IdUsuario)
                .HasName("PK__Usuario__5B65BF97DD96F65F");

            entity.ToTable("Usuario");

            entity.HasIndex(e => e.Email,
                "UQ__Usuario__A9D10534AE1E1A89")
                .IsUnique();

            entity.Property(e => e.Email)
                .HasMaxLength(50)
                .IsUnicode(false);

            entity.Property(e => e.Nome)
                .HasMaxLength(100)
                .IsUnicode(false);

            entity.Property(e => e.Senha)
                .HasMaxLength(255)
                .IsUnicode(false);

            entity.Property(e => e.TipoUsuario)
                .HasMaxLength(20)
                .IsUnicode(false);

            // Relacionamento: usuário que está seguindo
            entity.HasMany(e => e.UsuarioSeguidorIdUsuarioNavigations)
                .WithOne(e => e.IdUsuarioNavigation)
                .HasForeignKey(e => e.IdUsuario)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__UsuarioSe__IdUsu__72C60C4A");

            // Relacionamento: usuário que está sendo seguido
            entity.HasMany(e => e.UsuarioSeguidorIdSeguidorNavigations)
                .WithOne(e => e.IdSeguidorNavigation)
                .HasForeignKey(e => e.IdSeguidor)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__UsuarioSe__IdSeg__73BA3083");
        });

        modelBuilder.Entity<UsuarioSeguidor>(entity =>
        {
            entity.HasKey(e => new { e.IdUsuario, e.IdSeguidor })
                .HasName("PK__UsuarioS__9BC52939590DEF5D");

            entity.ToTable("UsuarioSeguidor");

            entity.Property(e => e.DataSeguimento)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
