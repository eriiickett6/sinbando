// Reproductor de vídeo vertical, como en las redes. Sin descarga.
export function VideoVertical({
  mp4,
  poster,
  titulo,
  cargar = "none",
}: {
  mp4: string;
  poster?: string;
  titulo: string;
  cargar?: "none" | "metadata";
}) {
  return (
    <div className="video-vertical">
      <video
        controls
        playsInline
        preload={cargar}
        poster={poster}
        controlsList="nodownload noplaybackrate"
        disablePictureInPicture
        aria-label={`Vídeo explicativo: ${titulo}`}
      >
        <source src={mp4} type="video/mp4" />
        Tu navegador no puede reproducir este vídeo.
      </video>
    </div>
  );
}
