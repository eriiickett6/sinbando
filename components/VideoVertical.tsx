// Reproductor de vídeo sin descarga: vertical como en las redes u horizontal para los documentales.
export function VideoVertical({
  mp4,
  poster,
  titulo,
  cargar = "none",
  horizontal = false,
  etiqueta = "Vídeo explicativo",
}: {
  mp4: string;
  poster?: string;
  titulo: string;
  cargar?: "none" | "metadata";
  horizontal?: boolean;
  etiqueta?: string;
}) {
  return (
    <div className={horizontal ? "video-vertical video-horizontal" : "video-vertical"}>
      <video
        controls
        playsInline
        preload={cargar}
        poster={poster}
        controlsList="nodownload noplaybackrate"
        disablePictureInPicture
        aria-label={`${etiqueta}: ${titulo}`}
      >
        <source src={mp4} type="video/mp4" />
        Tu navegador no puede reproducir este vídeo.
      </video>
    </div>
  );
}
