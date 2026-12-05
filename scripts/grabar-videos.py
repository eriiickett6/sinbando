"""Graba el vídeo vertical (1080x1920, 30 fps) de cada caso a partir de la página /video/[slug].

Uso: con la web arrancada (npm run start), ejecutar
    python3 scripts/grabar-videos.py http://localhost:3000 [slug ...]
Necesita: pip install playwright && playwright install chromium, y ffmpeg.
Los vídeos se guardan en public/videos/<slug>.mp4.
"""
import asyncio, json, os, subprocess, sys, tempfile, urllib.request

FPS = 30
ANIMACION = 2.0  # segundos animados al inicio de cada escena; el resto se mantiene fijo
ANCHO, ALTO = 1080, 1920
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SALIDA = os.path.join(RAIZ, "public", "videos")
X264 = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-r", str(FPS)]


async def grabar_escena(pagina, base, slug, n, destino):
    await pagina.goto(f"{base}/video/{slug}?e={n}", wait_until="networkidle")
    await pagina.evaluate("document.fonts.ready")
    info = await pagina.evaluate("({n: +document.querySelector('main').dataset.escenas, d: +document.querySelector('main').dataset.duracion})")
    duracion = info["d"]
    tmp = destino + ".tmp.mp4"
    ff = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-",
         "-vf", f"scale={ANCHO}:{ALTO},tpad=stop_mode=clone:stop_duration={duracion - ANIMACION:.3f}", *X264, tmp],
        stdin=subprocess.PIPE,
    )
    cuadros = int(ANIMACION * FPS)
    for k in range(cuadros):
        ms = k * 1000 / FPS
        await pagina.evaluate(f"document.getAnimations().forEach(a => {{ a.pause(); a.currentTime = {ms}; }})")
        ff.stdin.write(await pagina.screenshot(type="jpeg", quality=92))
    ff.stdin.close()
    if ff.wait() != 0:
        raise RuntimeError(f"ffmpeg falló en {slug} escena {n}")
    os.replace(tmp, destino)
    return info["n"]


async def grabar_caso(navegador, base, slug):
    pagina = await navegador.new_page(viewport={"width": ANCHO, "height": ALTO})
    with tempfile.TemporaryDirectory() as dir_tmp:
        escenas, n, total = [], 0, 1
        while n < total:
            destino = os.path.join(dir_tmp, f"{n:02d}.mp4")
            total = await grabar_escena(pagina, base, slug, n, destino)
            escenas.append(destino)
            n += 1
        lista = os.path.join(dir_tmp, "lista.txt")
        with open(lista, "w") as f:
            f.writelines(f"file '{e}'\n" for e in escenas)
        unido = os.path.join(dir_tmp, "unido.mp4")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lista, "-c", "copy", unido], check=True)
        final_tmp = os.path.join(SALIDA, f"{slug}.tmp.mp4")
        # Pista de audio en silencio: algunas redes rechazan vídeos sin audio
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", unido, "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo",
                        "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-shortest", "-movflags", "+faststart", final_tmp], check=True)
        os.replace(final_tmp, os.path.join(SALIDA, f"{slug}.mp4"))
        # Imagen de portada para el reproductor de la web
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", "3.5", "-i", os.path.join(SALIDA, f"{slug}.mp4"),
                        "-frames:v", "1", "-vf", "scale=540:960", "-q:v", "4", os.path.join(SALIDA, f"{slug}.jpg")], check=True)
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


asyncio.run(main())
