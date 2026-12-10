# Simülasyon sesleri

"Örnek Okuma Simüle Et" butonu bu klasördeki dosyayı gerçekten `POST /api/analyze` isteğine gönderir. Ses dosyaları git'e **girmez**.

Dosya adı, metnin `id` değeriyle aynı olmalı (`src/data/texts.ts`). Uzantı `.wav`, `.webm` veya `.m4a` olabilir:

| Metin | Dosya adı |
|---|---|
| Dal ile Bal | `bal.wav` |
| Pınar Pazarda | `pazar.wav` |
| Ördek Eve Dönüyor | `ordek.wav` |

Bir metnin dosyası yoksa o metinde simülasyon butonu görünmez.

**Çocuk sesi kullanmayın.** Kayıtları ekipten bir yetişkin yapsın ve bilerek 1–2 hata eklesin (bkz. `ornek-sesler/README.md`).
