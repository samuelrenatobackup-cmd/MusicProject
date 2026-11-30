# 🎵 JSMusic

**JSMusic** é uma plataforma de streaming musical desenvolvida como projeto de estudo, com o objetivo de aplicar conceitos de desenvolvimento Full Stack, arquitetura de APIs REST, autenticação, modelagem de banco de dados e integração entre aplicações.

O projeto é dividido em duas aplicações independentes: **BackEnd**, responsável pelas regras de negócio e gerenciamento dos dados, e **FrontEnd**, responsável pela interface e interação com os usuários.

## 🏗️ Arquitetura do Projeto

```text
JSMusic/
│
├── BackEnd/
│   └── JSMusic/
│       ├── Controllers/
│       ├── DTOs/
│       ├── Data/
│       ├── Interfaces/
│       ├── Models/
│       ├── Repositories/
│       └── Program.cs
│
└── FrontEnd/
    └── JSMusicF/
        ├── public/
        ├── src/
        │   ├── components/
        │   ├── pages/
        │   ├── services/
        │   └── ...
        └── package.json
```

## 🚀 Funcionalidades

### 👤 Usuários e autenticação
- Cadastro e gerenciamento de usuários.
- Login com validação de credenciais.
- Autenticação utilizando JWT.
- Controle de acesso baseado em funções (Admin e Usuario).

### 🎤 Conteúdo musical
- Gerenciamento de artistas.
- Cadastro e gerenciamento de álbuns.
- Gerenciamento de músicas.
- Associação de músicas a artistas, álbuns e gêneros.

### ❤️ Playlists
- Criação de playlists personalizadas.
- Edição de nome e privacidade.
- Adição e remoção de músicas.
- Organização da ordem das músicas.
- Playlist automática de músicas curtidas.
- Controle de acesso às playlists públicas e privadas.

### 🤝 Sistema de seguidores
- Seguir e deixar de seguir usuários.
- Listagem de seguidores.
- Listagem de usuários seguidos.
- Verificação de relacionamento.
- Contagem de seguidores e seguindo.

## 🛠️ Tecnologias utilizadas

### BackEnd
- C#
- ASP.NET Core 10
- Entity Framework Core 10
- SQL Server
- JWT (JSON Web Token)
- ASP.NET Core Identity PasswordHasher
- Swagger / OpenAPI

### FrontEnd
- React
- JavaScript
- Vite
- CSS

## ⚙️ Como executar

### 1. Clonar o repositório

```bash
git clone URL_DO_REPOSITORIO
cd JSMusic
```

### 2. Configurar o BackEnd

Entre na pasta do projeto:

```bash
cd BackEnd/JSMusic
```

Restaure as dependências:

```bash
dotnet restore
```

Configure a conexão com o SQL Server e as configurações JWT no arquivo `appsettings.json` ou por variáveis de ambiente.

Execute a API:

```bash
dotnet run
```

### 3. Configurar o FrontEnd

Em outro terminal, entre na pasta:

```bash
cd FrontEnd/JSMusicF
```

Instale as dependências:

```bash
npm install
```

Execute a aplicação:

```bash
npm run dev
```

O Vite disponibilizará o endereço local da aplicação no terminal.

## 📚 Documentação da API

Com o BackEnd em execução, acesse a documentação interativa do Swagger pelo endereço disponibilizado pela aplicação:


http://localhost:PORTA/swagger
```

## 🗄️ Banco de Dados

O projeto utiliza SQL Server para armazenar os dados da plataforma, com relacionamentos entre usuários, artistas, álbuns, músicas, gêneros e playlists.

O Entity Framework Core é utilizado para mapear as entidades e realizar as operações no banco de dados.

## 👨‍💻 Autor

