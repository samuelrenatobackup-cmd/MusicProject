
using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using JSMusic.Interfaces;

namespace JSMusic.Repositories
{
    public class CloudinaryRepository : ICloudinaryRepository
    {
        private readonly Cloudinary _cloudinary;

        public CloudinaryRepository(Cloudinary cloudinary)
        {
            _cloudinary = cloudinary;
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
