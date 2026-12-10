
using Microsoft.EntityFrameworkCore;
using JSMusic.Models;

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

    public virtual DbSet<Musica> Musicas { get; set; }
    public virtual DbSet<Playlist> Playlists { get; set; }
    public virtual DbSet<PlaylistMusica> PlaylistMusicas { get; set; }
    public virtual DbSet<Usuario> Usuarios { get; set; }
    public virtual DbSet<UsuarioSeguidor> UsuarioSeguidors { get; set; }
    public virtual DbSet<PreferenciaGenero> PreferenciaGeneros { get; set; }

    // INDICAÇÕES DE MÚSICAS
    public virtual DbSet<IndicacaoMusica> IndicacoesMusica { get; set; }

    protected override void OnConfiguring(
        DbContextOptionsBuilder optionsBuilder)
    {
        if (!optionsBuilder.IsConfigured)
        {
            optionsBuilder.UseSqlServer(
                "Server=(localdb)\\MSSQLLocalDB;Database=JSMusic;Trusted_Connection=True;TrustServerCertificate=True;");
        }
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // ==========================================
        // MUSICA
        // ==========================================

        modelBuilder.Entity<Musica>(entity =>
        {
            entity.HasKey(e => e.IdMusica);

            entity.ToTable("Musica");

            entity.HasIndex(e => e.SpotifyId)
                .IsUnique()
                .HasDatabaseName("UQ_Musica_SpotifyId");

            entity.Property(e => e.SpotifyId)
                .HasMaxLength(100)
                .IsUnicode(false)
                .IsRequired();

            entity.Property(e => e.Nome)
                .HasMaxLength(200)
                .IsUnicode(false)
                .IsRequired();

            entity.Property(e => e.Artistas)
                .HasMaxLength(500)
                .IsUnicode(false);

            entity.Property(e => e.Album)
                .HasMaxLength(200)
                .IsUnicode(false);

            entity.Property(e => e.DuracaoMs)
                .IsRequired();

            entity.Property(e => e.UrlImagem)
                .HasMaxLength(1000)
                .IsUnicode(false);

            entity.Property(e => e.UrlAudio)
                .HasMaxLength(1000)
                .IsUnicode(false);

            entity.Property(e => e.SpotifyUrl)
                .HasMaxLength(500)
                .IsUnicode(false);
        });

        // ==========================================
        // PLAYLIST
        // ==========================================

        modelBuilder.Entity<Playlist>(entity =>
        {
            entity.HasKey(e => e.IdPlaylist);

            entity.ToTable("Playlist", table =>
            {
                table.HasCheckConstraint(
                    "CK_Playlist_Tipo",
                    "[TipoPlaylist] IN ('Curtidas', 'Personalizada')");
            });

            entity.HasIndex(e => e.IdUsuario)
                .IsUnique()
                .HasDatabaseName("UX_Playlist_Curtidas")
                .HasFilter("([TipoPlaylist]='Curtidas')");

            entity.Property(e => e.DataCriacao)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime");

            entity.Property(e => e.Nome)
                .HasMaxLength(100)
                .IsUnicode(false)
                .IsRequired();

            entity.Property(e => e.TipoPlaylist)
                .HasMaxLength(20)
                .IsUnicode(false)
                .IsRequired();

            entity.HasOne(d => d.IdUsuarioNavigation)
                .WithMany(p => p.Playlists)
                .HasForeignKey(d => d.IdUsuario)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Playlist_Usuario");
        });

        // ==========================================
        // PLAYLIST MUSICA
        // ==========================================

        modelBuilder.Entity<PlaylistMusica>(entity =>
        {
            entity.HasKey(e => new
            {
                e.IdPlaylist,
                e.IdMusica
            });

            entity.ToTable("PlaylistMusica", table =>
            {
                table.HasCheckConstraint(
                    "CK_PlaylistMusica_Posicao",
                    "[Posicao] IS NULL OR [Posicao] >= 0");
            });

            entity.Property(e => e.DataAdicao)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime");

            entity.HasOne(d => d.IdMusicaNavigation)
                .WithMany(p => p.PlaylistMusicas)
                .HasForeignKey(e => e.IdMusica)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PlaylistMusica_Musica");

            entity.HasOne(d => d.IdPlaylistNavigation)
                .WithMany(p => p.PlaylistMusicas)
                .HasForeignKey(e => e.IdPlaylist)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PlaylistMusica_Playlist");
        });

        // ==========================================
        // USUARIO
        // ==========================================

        modelBuilder.Entity<Usuario>(entity =>
        {
            entity.HasKey(e => e.IdUsuario);

            entity.ToTable("Usuario");

            entity.HasIndex(e => e.Email)
                .IsUnique();

            entity.Property(e => e.Ativo)
                .HasDefaultValueSql("((1))");

            entity.Property(e => e.PreferenciasConfiguradas)
                .HasDefaultValue(false);

            entity.Property(e => e.Email)
                .HasMaxLength(50)
                .IsUnicode(false)
                .IsRequired();

            entity.Property(e => e.Nome)
                .HasMaxLength(100)
                .IsUnicode(false)
                .IsRequired();

            entity.Property(e => e.Senha)
                .HasMaxLength(255)
                .IsUnicode(false)
                .IsRequired();

            entity.Property(e => e.TipoUsuario)
                .HasMaxLength(20)
                .IsUnicode(false)
                .IsRequired();

            entity.Property(e => e.UrlImagem)
                .HasMaxLength(500)
                .IsUnicode(false);

            entity.Property(e => e.SpotifyId)
                .HasMaxLength(100)
                .HasColumnType("nvarchar(100)");

            entity.Property(e => e.SpotifyAccessToken)
                .HasColumnType("nvarchar(max)");

            entity.Property(e => e.SpotifyRefreshToken)
                .HasColumnType("nvarchar(max)");

            entity.Property(e => e.SpotifyTokenExpiraEm)
                .HasColumnType("datetime2");
        });

        // ==========================================
        // USUARIO SEGUIDOR
        // ==========================================

        modelBuilder.Entity<UsuarioSeguidor>(entity =>
        {
            entity.HasKey(e => new
            {
                e.IdUsuario,
                e.IdSeguidor
            });

            entity.ToTable("UsuarioSeguidor");

            entity.Property(e => e.DataSeguimento)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime");

            entity.HasOne(d => d.IdSeguidorNavigation)
                .WithMany(p => p.UsuarioSeguidorIdSeguidorNavigations)
                .HasForeignKey(e => e.IdSeguidor)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_UsuarioSeguidor_Seguidor");

            entity.HasOne(d => d.IdUsuarioNavigation)
                .WithMany(p => p.UsuarioSeguidorIdUsuarioNavigations)
                .HasForeignKey(e => e.IdUsuario)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_UsuarioSeguidor_Usuario");
        });

        // ==========================================
        // PREFERENCIA GENERO
        // ==========================================

        modelBuilder.Entity<PreferenciaGenero>(entity =>
        {
            entity.HasKey(e => new
            {
                e.IdUsuario,
                e.Genero
            });

            entity.ToTable("PreferenciaGenero", table =>
            {
                table.HasCheckConstraint(
                    "CK_PreferenciaGenero_Genero",
                    "LEN(LTRIM(RTRIM([Genero]))) > 0");
            });

            entity.Property(e => e.Genero)
                .HasMaxLength(50)
                .IsUnicode(false)
                .IsRequired();

            entity.HasOne<Usuario>()
                .WithMany()
                .HasForeignKey(e => e.IdUsuario)
                .OnDelete(DeleteBehavior.Cascade)
                .HasConstraintName("FK_PreferenciaGenero_Usuario");
        });

        // ==========================================
        // INDICACAO MUSICA
        // ==========================================

        modelBuilder.Entity<IndicacaoMusica>(entity =>
        {
            entity.HasKey(e => e.IdIndicacao);

            entity.ToTable("IndicacaoMusica", table =>
            {
                table.HasCheckConstraint(
                    "CK_IndicacaoMusica_Status",
                    "[Status] IN ('Pendente', 'Aprovada', 'Recusada')");

                table.HasCheckConstraint(
                    "CK_IndicacaoMusica_Duracao",
                    "[DuracaoMs] >= 0");
            });

            entity.Property(e => e.SpotifyId)
                .HasMaxLength(100)
                .IsUnicode(false)
                .IsRequired();

            entity.Property(e => e.Nome)
                .HasMaxLength(200)
                .IsUnicode(false)
                .IsRequired();

            entity.Property(e => e.Artistas)
                .HasMaxLength(500)
                .IsUnicode(false);

            entity.Property(e => e.Album)
                .HasMaxLength(200)
                .IsUnicode(false);

            entity.Property(e => e.DuracaoMs)
                .IsRequired();

            entity.Property(e => e.UrlImagem)
                .HasMaxLength(1000)
                .IsUnicode(false);

            entity.Property(e => e.SpotifyUrl)
                .HasMaxLength(500)
                .IsUnicode(false);

            entity.Property(e => e.Status)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasDefaultValue("Pendente")
                .IsRequired();

            entity.Property(e => e.DataIndicacao)
                .HasColumnType("datetime2")
                .HasDefaultValueSql("(SYSUTCDATETIME())");

            entity.HasIndex(e => e.Status)
                .HasDatabaseName("IX_IndicacaoMusica_Status");

            entity.HasIndex(e => e.SpotifyId)
                .HasDatabaseName("IX_IndicacaoMusica_SpotifyId");

            entity.HasIndex(e => e.IdUsuario)
                .HasDatabaseName("IX_IndicacaoMusica_IdUsuario");

            entity.HasOne(d => d.IdUsuarioNavigation)
                .WithMany()
                .HasForeignKey(d => d.IdUsuario)
                .OnDelete(DeleteBehavior.Restrict)
                .HasConstraintName("FK_IndicacaoMusica_Usuario");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
