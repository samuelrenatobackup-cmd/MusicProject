 CREATE DATABASE JSMusic;
GO

USE JSMusic;
GO


CREATE TABLE Usuario (
    IdUsuario INT IDENTITY(1,1) PRIMARY KEY,
    Nome VARCHAR(100) NOT NULL,
    Email VARCHAR(50) NOT NULL UNIQUE,
    Senha VARCHAR(255) NOT NULL,
    TipoUsuario VARCHAR(20) NOT NULL
        CHECK (TipoUsuario IN ('Admin', 'Usuario'))
);


CREATE TABLE Artista (
    IdArtista INT IDENTITY(1,1) PRIMARY KEY,
    IdUsuario INT NOT NULL UNIQUE,

    FOREIGN KEY (IdUsuario)
        REFERENCES Usuario(IdUsuario)
);


CREATE TABLE Musica (
    IdMusica INT IDENTITY(1,1) PRIMARY KEY,
    Nome VARCHAR(100) NOT NULL,
    Duracao INT NOT NULL,
    UrlAudio VARCHAR(255) NOT NULL
);


CREATE TABLE Genero (
    IdGenero INT IDENTITY(1,1) PRIMARY KEY,
    Nome VARCHAR(100) NOT NULL
);


CREATE TABLE Album (
    IdAlbum INT IDENTITY(1,1) PRIMARY KEY,
    Nome VARCHAR(100) NOT NULL,
    DataLancamento DATE
);


CREATE TABLE ArtistaAlbum (
    IdAlbum INT NOT NULL,
    IdArtista INT NOT NULL,

    PRIMARY KEY (IdAlbum, IdArtista),

    FOREIGN KEY (IdAlbum)
        REFERENCES Album(IdAlbum),

    FOREIGN KEY (IdArtista)
        REFERENCES Artista(IdArtista)
);


CREATE TABLE AlbumMusica (
    IdAlbum INT NOT NULL,
    IdMusica INT NOT NULL,

    PRIMARY KEY (IdAlbum, IdMusica),

    FOREIGN KEY (IdAlbum)
        REFERENCES Album(IdAlbum),

    FOREIGN KEY (IdMusica)
        REFERENCES Musica(IdMusica)
);


CREATE TABLE ArtistaMusica (
    IdMusica INT NOT NULL,
    IdArtista INT NOT NULL,

    PRIMARY KEY (IdMusica, IdArtista),

    FOREIGN KEY (IdMusica)
        REFERENCES Musica(IdMusica),

    FOREIGN KEY (IdArtista)
        REFERENCES Artista(IdArtista)
);

CREATE TABLE MusicaGenero (
    IdGenero INT NOT NULL,
    IdMusica INT NOT NULL,

    PRIMARY KEY (IdGenero, IdMusica),

    FOREIGN KEY (IdGenero)
        REFERENCES Genero(IdGenero),

    FOREIGN KEY (IdMusica)
        REFERENCES Musica(IdMusica)
);



INSERT INTO Usuario (Nome, Email, Senha, TipoUsuario)
VALUES
('Samuel Renato', 'admin@jsmusic.com', CONVERT(VARCHAR(64), HASHBYTES('SHA2_256', 'admin123'), 2), 'Admin'),
('The Weeknd', 'weeknd@jsmusic.com', CONVERT(VARCHAR(64), HASHBYTES('SHA2_256', 'weeknd123'), 2), 'Usuario'),
('Taylor Swift', 'taylor@jsmusic.com', CONVERT(VARCHAR(64), HASHBYTES('SHA2_256', 'taylor123'), 2), 'Usuario');

INSERT INTO Artista (IdUsuario)
VALUES
(2),
(3);

INSERT INTO Musica (Nome, Duracao, UrlAudio)
VALUES
('Blinding Lights', 200, 'https://exemplo.com/blinding-lights.mp3'),
('Save Your Tears', 215, 'https://exemplo.com/save-your-tears.mp3'),
('Anti-Hero', 200, 'https://exemplo.com/anti-hero.mp3'),
('Cruel Summer', 178, 'https://exemplo.com/cruel-summer.mp3'),
('Starboy', 230, 'https://exemplo.com/starboy.mp3');

INSERT INTO Genero (Nome)
VALUES
('Pop'),
('R&B'),
('Synth-pop'),
('Indie Pop');

INSERT INTO Album (Nome, DataLancamento)
VALUES
('After Hours', '2020-03-20'),
('Starboy', '2016-11-25'),
('Midnights', '2022-10-21'),
('Lover', '2019-08-23');

INSERT INTO ArtistaAlbum (IdAlbum, IdArtista)
VALUES
(1, 1),
(2, 1),
(3, 2),
(4, 2);

INSERT INTO AlbumMusica (IdAlbum, IdMusica)
VALUES
(1, 1),
(1, 2),
(2, 5),
(3, 3),
(4, 4);

INSERT INTO ArtistaMusica (IdMusica, IdArtista)
VALUES
(1, 1),
(2, 1),
(3, 2),
(4, 2),
(5, 1);

INSERT INTO MusicaGenero (IdGenero, IdMusica)
VALUES
(1, 1),
(3, 1),
(1, 2),
(2, 2),
(1, 3),
(4, 3),
(1, 4),
(4, 4),
(1, 5),
(2, 5);
GO

SELECT * FROM Usuario;
SELECT * FROM Artista;
SELECT * FROM Musica;
SELECT * FROM Genero;
SELECT * FROM Album;
SELECT * FROM ArtistaAlbum;
SELECT * FROM AlbumMusica;
SELECT * FROM ArtistaMusica;
SELECT * FROM MusicaGenero;
USE JSMusic;
GO

ALTER TABLE Musica
ADD UrlImagem VARCHAR(500) NULL;
GO
UPDATE Musica
SET UrlImagem = 'https://exemplo.com/blinding-lights.jpg'
WHERE IdMusica = 1;

UPDATE Musica
SET UrlImagem = 'https://exemplo.com/save-your-tears.jpg'
WHERE IdMusica = 2;

UPDATE Musica
SET UrlImagem = 'https://exemplo.com/anti-hero.jpg'
WHERE IdMusica = 3;
ALTER TABLE Musica
ALTER COLUMN UrlAudio VARCHAR(500) NOT NULL;
[13:47, 30/11/2026] Samuel: ALTER TABLE Musica
ADD
    NumeroCurtidas BIGINT NOT NULL DEFAULT 0,
    NumeroVisualizacoes BIGINT NOT NULL DEFAULT 0;
GO


-- ==========================================
-- CRIAÇÃO DA TABELA USUARIOSEGUIDOR
-- ==========================================

CREATE TABLE UsuarioSeguidor (
    IdUsuario INT NOT NULL,
    IdSeguidor INT NOT NULL,

    DataSeguimento DATETIME NOT NULL DEFAULT GETDATE(),

    PRIMARY KEY (IdUsuario, IdSeguidor),

    FOREIGN KEY (IdUsuario)
        REFERENCES Usuario(IdUsuario),

    FOREIGN KEY (IdSeguidor)
        REFERENCES Usuario(IdUsuario),

    CHECK (IdUsuario <> IdSeguidor)
);
GO

ALTER TABLE Usuario
ADD Ativo BIT NOT NULL
    CONSTRAINT DF_Usuario_Ativo DEFAULT 1;
GO
SELECT
    IdUsuario,
    Nome,
    Email,
    TipoUsuario,
    Ativo
FROM Usuario;
