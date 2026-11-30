
using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using JSMusic.Interfaces;
using Microsoft.AspNetCore.Http;
using JSMusic.Data;
namespace JSMusic.Repositories
{
    public class CloudinaryRepository : ICloudinaryRepository
    {
        private readonly Cloudinary _cloudinary;

        public CloudinaryRepository(Cloudinary cloudinary)
        {
            _cloudinary = cloudinary;
        }

        public async Task<string> UploadImagemAsync(IFormFile imagem)
        {
            if (imagem == null || imagem.Length == 0)
                throw new ArgumentException("A imagem não foi enviada.");

            await using var stream = imagem.OpenReadStream();

            var parametros = new ImageUploadParams
            {
                File = new FileDescription(imagem.FileName, stream),
                Folder = "JSMusic/Musicas"
            };

            var resultado = await _cloudinary.UploadAsync(parametros);

            if (resultado.Error != null)
                throw new Exception(resultado.Error.Message);

            return resultado.SecureUrl.ToString();
        }

        public async Task<string> UploadAudioAsync(IFormFile audio)
        {
            if (audio == null || audio.Length == 0)
                throw new ArgumentException("O áudio não foi enviado.");

            await using var stream = audio.OpenReadStream();

            var parametros = new VideoUploadParams
            {
                File = new FileDescription(audio.FileName, stream),
                Folder = "JSMusic/Audio"
            };

            var resultado = await _cloudinary.UploadAsync(parametros);

            if (resultado.Error != null)
                throw new Exception(resultado.Error.Message);

            return resultado.SecureUrl.ToString();
        }
    }
}
