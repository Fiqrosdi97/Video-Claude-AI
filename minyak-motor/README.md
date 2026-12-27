# Motor Batuk?! – video lawak berfakta minyak motor

Video menegak 1080×1920, 30 fps. Model: `rumah.glb`, `budak.glb`.

Bina semula (perlu Node, Playwright, ffmpeg, Python + numpy/scipy):

```sh
npm i three@0.170 esbuild @fontsource/baloo-2 @fontsource/luckiest-guy @suarify/kapas-tts
cp node_modules/@fontsource/baloo-2/files/baloo-2-latin-800-normal.woff2 node_modules/@fontsource/luckiest-guy/files/luckiest-guy-latin-400-normal.woff2 .
cp -r node_modules/@suarify/kapas-tts kapas
python3 -m http.server 8123 &
node tts.cjs            # lines.json -> vo/*.wav
python3 plan.py         # masa setiap dialog -> plan.json
python3 audio.py        # suara + kesan bunyi + muzik -> mix.wav
npx esbuild main.mjs --bundle --format=esm --outfile=main.js
bash render.sh          # -> out.mp4
```

Tukar dialog dalam `lines.json` (`cap` = kapsyen, `say` = sebutan). Kamera dan gerak badan ikut masa dialog secara automatik.

## Suara rujukan (pilihan)

`klon-suara.py` guna Chatterbox Multilingual (`ms`) untuk meniru suara rujukan, dan `assemble.py` menggabungkan klip ke `vo/`.
Hanya guna suara orang yang memberi izin. Rakaman rujukan, klip tiruan dan video berkaitan sengaja tidak disimpan di repo awam ini.
Suara motor berasaskan model Suarify `kecil-tts` Firdaus (CC BY 4.0).
