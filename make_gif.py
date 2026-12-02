#!/usr/bin/env python3
"""Buat GIF animasi maskot Arkael AI (blink + talking) dari logo PNG.

Cara pakai (di Termux / Linux / Windows):
    python make_gif.py assets/arkael-ai-original.png assets/arkael-ai-talking.gif

Butuh Pillow (kalau belum ada):
    pip install pillow

Animasi (loop selamanya, ~2 detik):
  - kepala naik-turun kecil dengan ritme bicara (bob cepat + pelan),
  - miring sedikit ke kiri-kanan,
  - glow berdenyut (brightness naik-turun),
  - sesekali "kedip" (kepala mengecil vertikal sebentar).

Input boleh PNG 512px (RGBA, transparan). Output GIF 220px, transparan.
"""

import math
import sys

try:
    from PIL import Image, ImageEnhance
except ImportError:
    print("Pillow belum terpasang. Jalankan: pip install pillow")
    sys.exit(1)


def make_gif(src_path, dst_path, size=220, frames_n=24, duration_ms=90):
    src = Image.open(src_path).convert("RGBA")
    frames = []
    for i in range(frames_n):
        t = i / frames_n
        # Ritme bicara: bob cepat (ngomong) + bob pelan (napas)
        dy = 2.0 * math.sin(2 * math.pi * 3 * t) + 1.0 * math.sin(2 * math.pi * 7 * t)
        # Miring sedikit
        angle = 1.2 * math.sin(2 * math.pi * 2 * t)
        # Glow berdenyut mengikuti ritme bicara
        br = 1.0 + 0.07 * (0.5 + 0.5 * math.sin(2 * math.pi * 3 * t + 0.6))
        # "Kedip": di tengah loop kepala mengecil vertikal sebentar
        squash = 1.0
        if 0.45 <= t < 0.52:
            squash = 0.96
        base = max(2, round(size * 0.94))
        lg = src.resize((base, base), Image.LANCZOS)
        if squash != 1.0:
            lg = lg.resize((base, max(2, round(base * squash))), Image.LANCZOS)
        lg = ImageEnhance.Brightness(lg).enhance(br)
        lg = lg.rotate(angle, resample=Image.BICUBIC, expand=False)
        fr = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        x = (size - lg.width) // 2
        y = (size - lg.height) // 2 + round(dy)
        fr.alpha_composite(lg, (x, y))
        frames.append(fr)
    frames[0].save(
        dst_path,
        save_all=True,
        append_images=frames[1:],
        duration=duration_ms,
        loop=0,
        disposal=2,
        optimize=True,
    )
    print(f"OK: {dst_path} ({frames_n} frame, {size}px, loop selamanya)")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Pakai: python make_gif.py <logo.png> <hasil.gif>")
        sys.exit(1)
    make_gif(sys.argv[1], sys.argv[2])
