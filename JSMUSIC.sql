-- ============================================================
-- JSMUSIC
-- INSTALACAO DO BANCO DE DADOS
-- SQL SERVER
-- ============================================================

-- =============================
-- 1. BANCO DE DADOS
-- =============================

IF DB_ID('JSMusic') IS NULL
    CREATE DATABASE JSMusic;
GO

USE JSMusic;
GO

SET NOCOUNT ON;
GO

-- =============================
-- 2. USUARIO
-- =============================

IF OBJECT_ID('dbo.Usuario', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Usuario
    (
        IdUsuario INT IDENTITY(1,1) PRIMARY KEY,
        Nome VARCHAR(100) NOT NULL,
        Email VARCHAR(50) NOT NULL,
        Senha VARCHAR(255) NOT NULL,
        TipoUsuario VARCHAR(20) NOT NULL,
        Ativo BIT NOT NULL
            CONSTRAINT DF_Usuario_Ativo DEFAULT 1,
        UrlImagem VARCHAR(500) NULL,
        PreferenciasConfiguradas BIT NOT NULL
            CONSTRAINT DF_Usuario_PreferenciasConfiguradas DEFAULT 0,

        CONSTRAINT UQ_Usuario_Email UNIQUE (Email),
        CONSTRAINT CK_Usuario_Tipo
            CHECK (TipoUsuario IN ('Admin', 'Usuario'))
    );
END;
GO

-- =============================
-- 3. CAMPOS ADICIONAIS DO USUARIO
-- =============================

IF COL_LENGTH('dbo.Usuario', 'Ativo') IS NULL
    ALTER TABLE dbo.Usuario
    ADD Ativo BIT NOT NULL
        CONSTRAINT DF_Usuario_Ativo DEFAULT 1;
GO

IF COL_LENGTH('dbo.Usuario', 'UrlImagem') IS NULL
    ALTER TABLE dbo.Usuario
    ADD UrlImagem VARCHAR(500) NULL;
GO

IF COL_LENGTH('dbo.Usuario', 'PreferenciasConfiguradas') IS NULL
    ALTER TABLE dbo.Usuario
    ADD PreferenciasConfiguradas BIT NOT NULL
        CONSTRAINT DF_Usuario_PreferenciasConfiguradas DEFAULT 0;
GO

IF COL_LENGTH('dbo.Usuario', 'SpotifyId') IS NULL
    ALTER TABLE dbo.Usuario
    ADD SpotifyId NVARCHAR(100) NULL;
GO

IF COL_LENGTH('dbo.Usuario', 'SpotifyAccessToken') IS NULL
    ALTER TABLE dbo.Usuario
    ADD SpotifyAccessToken NVARCHAR(MAX) NULL;
GO

IF COL_LENGTH('dbo.Usuario', 'SpotifyRefreshToken') IS NULL
    ALTER TABLE dbo.Usuario
    ADD SpotifyRefreshToken NVARCHAR(MAX) NULL;
GO

IF COL_LENGTH('dbo.Usuario', 'SpotifyTokenExpiraEm') IS NULL
    ALTER TABLE dbo.Usuario
    ADD SpotifyTokenExpiraEm DATETIME2 NULL;
GO

-- =============================
-- 4. MUSICA
-- =============================

IF OBJECT_ID('dbo.Musica', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Musica
    (
        IdMusica INT IDENTITY(1,1) PRIMARY KEY,
        SpotifyId VARCHAR(100) NOT NULL,
        Nome VARCHAR(200) NOT NULL,
        Artistas VARCHAR(500) NULL,
        Album VARCHAR(200) NULL,
        DuracaoMs INT NOT NULL
            CONSTRAINT DF_Musica_DuracaoMs DEFAULT 0,
        UrlImagem VARCHAR(1000) NULL,
        SpotifyUrl VARCHAR(500) NULL,
        UrlAudio VARCHAR(1000) NULL,

        CONSTRAINT CK_Musica_Duracao
            CHECK (DuracaoMs >= 0)
    );
END;
GO

-- =============================
-- 5. CAMPOS ADICIONAIS DA MUSICA
-- =============================

IF COL_LENGTH('dbo.Musica', 'SpotifyId') IS NULL
    ALTER TABLE dbo.Musica
    ADD SpotifyId VARCHAR(100) NULL;
GO

IF COL_LENGTH('dbo.Musica', 'Nome') IS NOT NULL
    ALTER TABLE dbo.Musica
    ALTER COLUMN Nome VARCHAR(200) NOT NULL;
GO

IF COL_LENGTH('dbo.Musica', 'Artistas') IS NULL
    ALTER TABLE dbo.Musica
    ADD Artistas VARCHAR(500) NULL;
GO

IF COL_LENGTH('dbo.Musica', 'Album') IS NULL
    ALTER TABLE dbo.Musica
    ADD Album VARCHAR(200) NULL;
GO

IF COL_LENGTH('dbo.Musica', 'DuracaoMs') IS NULL
    ALTER TABLE dbo.Musica
    ADD DuracaoMs INT NOT NULL
        CONSTRAINT DF_Musica_DuracaoMs DEFAULT 0;
GO

IF COL_LENGTH('dbo.Musica', 'UrlImagem') IS NULL
    ALTER TABLE dbo.Musica
    ADD UrlImagem VARCHAR(1000) NULL;
GO

IF COL_LENGTH('dbo.Musica', 'SpotifyUrl') IS NULL
    ALTER TABLE dbo.Musica
    ADD SpotifyUrl VARCHAR(500) NULL;
GO

IF COL_LENGTH('dbo.Musica', 'UrlAudio') IS NULL
    ALTER TABLE dbo.Musica
    ADD UrlAudio VARCHAR(1000) NULL;
GO

-- =============================
-- 6. INDICES DA MUSICA
-- =============================

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = 'UX_Musica_SpotifyId'
      AND object_id = OBJECT_ID('dbo.Musica')
)
BEGIN
    CREATE UNIQUE INDEX UX_Musica_SpotifyId
    ON dbo.Musica(SpotifyId)
    WHERE SpotifyId IS NOT NULL;
END;
GO

-- =============================
-- 7. PLAYLIST
-- =============================

IF OBJECT_ID('dbo.Playlist', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Playlist
    (
        IdPlaylist INT IDENTITY(1,1) PRIMARY KEY,
        IdUsuario INT NOT NULL,
        Nome VARCHAR(100) NOT NULL,
        Publica BIT NOT NULL,
        TipoPlaylist VARCHAR(20) NOT NULL,
        DataCriacao DATETIME NOT NULL
            CONSTRAINT DF_Playlist_DataCriacao DEFAULT GETDATE(),

        CONSTRAINT FK_Playlist_Usuario
            FOREIGN KEY (IdUsuario)
            REFERENCES dbo.Usuario(IdUsuario),

        CONSTRAINT CK_Playlist_Tipo
            CHECK (TipoPlaylist IN ('Curtidas', 'Personalizada'))
    );
END;
GO

-- =============================
-- 8. INDICE DE CURTIDAS
-- =============================

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = 'UX_Playlist_Curtidas'
      AND object_id = OBJECT_ID('dbo.Playlist')
)
BEGIN
    CREATE UNIQUE INDEX UX_Playlist_Curtidas
    ON dbo.Playlist(IdUsuario)
    WHERE TipoPlaylist = 'Curtidas';
END;
GO

-- =============================
-- 9. PLAYLIST MUSICA
-- =============================

IF OBJECT_ID('dbo.PlaylistMusica', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.PlaylistMusica
    (
        IdPlaylist INT NOT NULL,
        IdMusica INT NOT NULL,
        DataAdicao DATETIME NOT NULL
            CONSTRAINT DF_PlaylistMusica_DataAdicao DEFAULT GETDATE(),
        Posicao INT NULL,

        CONSTRAINT PK_PlaylistMusica
            PRIMARY KEY (IdPlaylist, IdMusica),

        CONSTRAINT FK_PlaylistMusica_Playlist
            FOREIGN KEY (IdPlaylist)
            REFERENCES dbo.Playlist(IdPlaylist),

        CONSTRAINT FK_PlaylistMusica_Musica
            FOREIGN KEY (IdMusica)
            REFERENCES dbo.Musica(IdMusica),

        CONSTRAINT CK_PlaylistMusica_Posicao
            CHECK (Posicao IS NULL OR Posicao >= 0)
    );
END;
GO

-- =============================
-- 10. USUARIO SEGUIDOR
-- =============================

IF OBJECT_ID('dbo.UsuarioSeguidor', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.UsuarioSeguidor
    (
        IdUsuario INT NOT NULL,
        IdSeguidor INT NOT NULL,
        DataSeguimento DATETIME NOT NULL
            CONSTRAINT DF_UsuarioSeguidor_Data DEFAULT GETDATE(),

        CONSTRAINT PK_UsuarioSeguidor
            PRIMARY KEY (IdUsuario, IdSeguidor),

        CONSTRAINT FK_UsuarioSeguidor_Usuario
            FOREIGN KEY (IdUsuario)
            REFERENCES dbo.Usuario(IdUsuario),

        CONSTRAINT FK_UsuarioSeguidor_Seguidor
            FOREIGN KEY (IdSeguidor)
            REFERENCES dbo.Usuario(IdUsuario),

        CONSTRAINT CK_UsuarioSeguidor_Diferentes
            CHECK (IdUsuario <> IdSeguidor)
    );
END;
GO

-- =============================
-- 11. PREFERENCIA DE GENERO
-- =============================

IF OBJECT_ID('dbo.PreferenciaGenero', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.PreferenciaGenero
    (
        IdUsuario INT NOT NULL,
        Genero VARCHAR(50) NOT NULL,

        CONSTRAINT PK_PreferenciaGenero
            PRIMARY KEY (IdUsuario, Genero),

        CONSTRAINT FK_PreferenciaGenero_Usuario
            FOREIGN KEY (IdUsuario)
            REFERENCES dbo.Usuario(IdUsuario)
            ON DELETE CASCADE,

        CONSTRAINT CK_PreferenciaGenero_Genero
            CHECK (LEN(LTRIM(RTRIM(Genero))) > 0)
    );
END;
GO

-- =============================
-- 12. INDICACAO DE MUSICA
-- =============================

IF OBJECT_ID('dbo.IndicacaoMusica', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.IndicacaoMusica
    (
        IdIndicacao INT IDENTITY(1,1) PRIMARY KEY,
        SpotifyId NVARCHAR(100) NOT NULL,
        Nome NVARCHAR(200) NOT NULL,
        Artistas NVARCHAR(500) NULL,
        Album NVARCHAR(200) NULL,
        DuracaoMs INT NOT NULL,
        UrlImagem NVARCHAR(1000) NULL,
        SpotifyUrl NVARCHAR(1000) NULL,
        IdUsuario INT NOT NULL,

        DataIndicacao DATETIME2 NOT NULL
            CONSTRAINT DF_IndicacaoMusica_DataIndicacao
            DEFAULT SYSUTCDATETIME(),

        Status NVARCHAR(20) NOT NULL
            CONSTRAINT DF_IndicacaoMusica_Status
            DEFAULT 'Pendente',

        CONSTRAINT FK_IndicacaoMusica_Usuario
            FOREIGN KEY (IdUsuario)
            REFERENCES dbo.Usuario(IdUsuario),

        CONSTRAINT CK_IndicacaoMusica_Status
            CHECK (Status IN ('Pendente', 'Aprovada', 'Recusada')),

        CONSTRAINT CK_IndicacaoMusica_Duracao
            CHECK (DuracaoMs >= 0)
    );
END;
GO

-- =============================
-- 13. INDICES DE INDICACAO
-- =============================

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = 'IX_IndicacaoMusica_Status'
      AND object_id = OBJECT_ID('dbo.IndicacaoMusica')
)
BEGIN
    CREATE INDEX IX_IndicacaoMusica_Status
    ON dbo.IndicacaoMusica(Status);
END;
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = 'IX_IndicacaoMusica_SpotifyId'
      AND object_id = OBJECT_ID('dbo.IndicacaoMusica')
)
BEGIN
    CREATE INDEX IX_IndicacaoMusica_SpotifyId
    ON dbo.IndicacaoMusica(SpotifyId);
END;
GO

IF NOT EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = 'IX_IndicacaoMusica_IdUsuario'
      AND object_id = OBJECT_ID('dbo.IndicacaoMusica')
)
BEGIN
    CREATE INDEX IX_IndicacaoMusica_IdUsuario
    ON dbo.IndicacaoMusica(IdUsuario);
END;
GO

-- =============================
-- 14. USUARIOS DE TESTE
-- =============================

DECLARE @SenhaPadrao VARCHAR(255) = '123456';

DECLARE @Usuarios TABLE
(
    Nome VARCHAR(100),
    Email VARCHAR(50),
    TipoUsuario VARCHAR(20)
);

INSERT INTO @Usuarios (Nome, Email, TipoUsuario)
VALUES
    ('Administrador Teste', 'admin.teste@jsmusic.com', 'Admin'),
    ('Joao Silva', 'joao@jsmusic.com', 'Usuario'),
    ('Maria Souza', 'maria@jsmusic.com', 'Usuario'),
    ('Pedro Santos', 'pedro@jsmusic.com', 'Usuario'),
    ('Ana Oliveira', 'ana@jsmusic.com', 'Usuario'),
    ('Lucas Costa', 'lucas@jsmusic.com', 'Usuario');

UPDATE U
SET
    U.Nome = T.Nome,
    U.Senha = @SenhaPadrao,
    U.TipoUsuario = T.TipoUsuario,
    U.Ativo = 1
FROM dbo.Usuario U
INNER JOIN @Usuarios T
    ON U.Email = T.Email;

INSERT INTO dbo.Usuario
(
    Nome,
    Email,
    Senha,
    TipoUsuario,
    Ativo
)
SELECT
    T.Nome,
    T.Email,
    @SenhaPadrao,
    T.TipoUsuario,
    1
FROM @Usuarios T
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Usuario U
    WHERE U.Email = T.Email
);
GO

-- =============================
-- 15. VALIDACAO
-- =============================

PRINT 'JSMUSIC - BANCO CONFIGURADO';

SELECT
    IdUsuario,
    Nome,
    Email,
    TipoUsuario,
    Ativo
FROM dbo.Usuario
ORDER BY IdUsuario;

SELECT * FROM dbo.Musica;
SELECT * FROM dbo.Playlist;
SELECT * FROM dbo.PlaylistMusica;
SELECT * FROM dbo.UsuarioSeguidor;
SELECT * FROM dbo.PreferenciaGenero;
SELECT * FROM dbo.IndicacaoMusica;

SELECT
    @@SERVERNAME AS Servidor,
    DB_NAME() AS Banco,
    SUSER_SNAME() AS Login;
GO

PRINT 'INSTALACAO FINALIZADA!';
GO
