"""Graba el vídeo vertical (o con FORMATO=documental, el documental horizontal) con voz (1080x1920, 30 fps) de cada caso a partir de la página /video/[slug].

Uso, con la web arrancada (npm run start):
    python3 scripts/grabar-videos.py http://localhost:3000 [slug ...]

Necesita ffmpeg y: pip install playwright piper-tts num2words && playwright install chromium
Voz: modelo Piper en español. Por defecto busca VOZ_PIPER (ruta al .onnx).
Los vídeos y sus portadas se guardan en public/videos/.
"""
import asyncio, os, re, subprocess, sys, tempfile, urllib.request, wave

FPS = 30
# FORMATO=documental graba los documentales horizontales (1920x1080) de /documental/[slug] en public/documentales
DOCUMENTAL = os.environ.get("FORMATO") == "documental"
ANCHO, ALTO = (1920, 1080) if DOCUMENTAL else (1080, 1920)
RUTA = "documental" if DOCUMENTAL else "video"
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SALIDA = os.path.join(RAIZ, "public", "documentales" if DOCUMENTAL else "videos")
X264 = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-pix_fmt", "yuv420p", "-r", str(FPS)]
VOZ = os.environ.get("VOZ_PIPER", os.path.expanduser("~/voz/voice-es-carlfm-x-low/es-carlfm-x-low.onnx"))

# --- Texto para la voz ---------------------------------------------------
from num2words import num2words

SIGLAS = {
    "PSOE": "Pesoe", "PP": "Pepé", "PNV": "Peneuve", "CDC": "Convergència", "PDeCAT": "Pedecát", "UCO": "Uco",
    "TSJ": "Tribunal Superior de Justicia", "TSJC": "Tribunal Superior de Justicia de Cataluña", "TC": "Constitucional",
    "BOE": "Boe", "ITV": "i te uves", "SEPI": "Sepi", "UPN": "u pe ene", "CGPJ": "Consejo General del Poder Judicial",
    "IRPF": "i erre pe efe", "CC": "Coalición Canaria", "BNG": "be ene gé", "ERC": "e erre cé", "AN": "Audiencia Nacional",
}


def para_voz(t: str) -> str:
    t = re.sub(r"\([^)]*\)", "", t)
    t = t.replace("+", "más de ").replace("%", " por ciento").replace("€", " euros").replace("M€", " millones de euros")
    t = re.sub(r"\b(\d{1,3}(?:\.\d{3})+)\b", lambda m: num2words(int(m.group(1).replace(".", "")), lang="es"), t)
    t = re.sub(r"\b(\d+),(\d+)\b", lambda m: f"{num2words(int(m.group(1)), lang='es')} coma {num2words(int(m.group(2)), lang='es')}", t)
    t = re.sub(r"\b\d+\b", lambda m: num2words(int(m.group(0)), lang="es"), t)
    for sigla, dicha in SIGLAS.items():
        t = re.sub(rf"\b{sigla}\b", dicha, t)
    t = re.sub(r"millones\s+euros", "millones de euros", t)
    t = re.sub(r"\s+([.,:;])", r"\1", t)
    return re.sub(r"\s+", " ", t).strip()


_voz = None


def sintetizar(texto: str, destino: str) -> float:
    global _voz
    from piper import PiperVoice, SynthesisConfig
    if _voz is None:
        _voz = PiperVoice.load(VOZ)
    with wave.open(destino, "wb") as w:
        _voz.synthesize_wav(para_voz(texto), w, syn_config=SynthesisConfig(length_scale=0.86, sentence_silence=0.25))
    with wave.open(destino, "rb") as w:
        return w.getnframes() / w.getframerate()


# --- Grabación -----------------------------------------------------------
def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *args], check=True)


async def grabar_toma(pagina, base, slug, n, carpeta):
    await pagina.goto(f"{base}/{RUTA}/{slug}?e={n}", wait_until="networkidle")
    await pagina.evaluate("document.fonts.ready")
    datos = await pagina.evaluate("({...document.querySelector('main').dataset})")
    total, animacion, narracion = int(datos["escenas"]), float(datos["animacion"]), datos["narracion"]

    voz = os.path.join(carpeta, f"{n:02d}-voz.wav")
    segundos_voz = sintetizar(narracion, voz)
    duracion = max(animacion + 0.6, segundos_voz + 0.9)

    # 1. Parte animada: un cuadro por cada 1/30 s
    anim = os.path.join(carpeta, f"{n:02d}-a.mp4")
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg",
                           "-i", "-", "-vf", f"scale={ANCHO}:{ALTO}", *X264, anim + ".tmp.mp4"], stdin=subprocess.PIPE)
    ultimo = None
    for k in range(int(animacion * FPS)):
        await pagina.evaluate(f"document.getAnimations().forEach(a => {{ a.pause(); a.currentTime = {k * 1000 / FPS}; }})")
        ultimo = await pagina.screenshot(type="jpeg", quality=92)
        ff.stdin.write(ultimo)
    ff.stdin.close()
    if ff.wait() != 0:
        raise RuntimeError(f"ffmpeg falló en {slug} toma {n}")
    os.replace(anim + ".tmp.mp4", anim)

    # 2. Resto de la toma: el último cuadro con un acercamiento lento
    fijo = os.path.join(carpeta, f"{n:02d}-ultimo.jpg")
    with open(fijo, "wb") as f:
        f.write(ultimo)
    resto = duracion - animacion
    cuadros = max(1, round(resto * FPS))
    mov = os.path.join(carpeta, f"{n:02d}-b.mp4")
    ffmpeg("-i", fijo, "-vf",
           f"scale={ANCHO * 2}:{ALTO * 2},zoompan=z='min(1+0.0003*on,1.04)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={cuadros}:s={ANCHO}x{ALTO}:fps={FPS}",
           "-frames:v", str(cuadros), *X264, mov + ".tmp.mp4")
    os.replace(mov + ".tmp.mp4", mov)

    # 3. Audio de la toma ajustado a su duración exacta
    audio = os.path.join(carpeta, f"{n:02d}-audio.wav")
    real = (int(animacion * FPS) + cuadros) / FPS
    ffmpeg("-i", voz, "-af", f"adelay=250|250,apad,atrim=0:{real:.3f}", "-ar", "44100", "-ac", "2", audio)
    return total, [anim, mov], audio


async def grabar_caso(navegador, base, slug):
    pagina = await navegador.new_page(viewport={"width": ANCHO, "height": ALTO})
    with tempfile.TemporaryDirectory() as tmp:
        videos, audios, n, total = [], [], 0, 1
        while n < total:
            total, partes, audio = await grabar_toma(pagina, base, slug, n, tmp)
            videos += partes
            audios.append(audio)
            n += 1
        lista_v = os.path.join(tmp, "v.txt")
        lista_a = os.path.join(tmp, "a.txt")
        with open(lista_v, "w") as f:
            f.writelines(f"file '{v}'\n" for v in videos)
        with open(lista_a, "w") as f:
            f.writelines(f"file '{a}'\n" for a in audios)
        video = os.path.join(tmp, "video.mp4")
        audio = os.path.join(tmp, "audio.wav")
        ffmpeg("-f", "concat", "-safe", "0", "-i", lista_v, "-c", "copy", video)
        ffmpeg("-f", "concat", "-safe", "0", "-i", lista_a, "-c", "copy", audio)
        final = os.path.join(SALIDA, f"{slug}.mp4")
        ffmpeg("-i", video, "-i", audio, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k",
               "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-shortest", "-movflags", "+faststart", final + ".tmp.mp4")
        os.replace(final + ".tmp.mp4", final)
        ffmpeg("-ss", "6.5" if DOCUMENTAL else "1.5", "-i", final, "-frames:v", "1", "-vf", "scale=960:540" if DOCUMENTAL else "scale=540:960", "-q:v", "4", os.path.join(SALIDA, f"{slug}.jpg"))
    await pagina.close()


async def main():
    from playwright.async_api import async_playwright
    base = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "http://localhost:3000"
    slugs = sys.argv[2:]
    if not slugs:
        with urllib.request.urlopen(f"{base}/sitemap.xml") as r:
            xml = r.read().decode()
        slugs = sorted({u.split("/casos/")[1].split("<")[0] for u in xml.split("<loc>") if "/casos/" in u})
    os.makedirs(SALIDA, exist_ok=True)
    async with async_playwright() as p:
        navegador = await p.chromium.launch()
        for i, slug in enumerate(slugs, 1):
            await grabar_caso(navegador, base, slug)
            print(f"[{i}/{len(slugs)}] {slug}.mp4", flush=True)
        await navegador.close()


if __name__ == "__main__":
    asyncio.run(main())
