# Okuma Dostum – Proof-of-Concept Demo

Çocuk ekrandaki metni sesli okur → sistem okumayı yazıya çevirir (Whisper) → hedef metinle kelime kelime karşılaştırır → sonuçları renkli gösterir.

```
src/
├── backend/        FastAPI + faster-whisper (Python 3.11+)
├── frontend/       Vite + React + TypeScript
└── ornek-sesler/   Yerel test kayıtları (repoya girmez)
```

> **KVKK:** Ses kayıtları diske kalıcı olarak yazılmaz, repoya eklenmez. Backend yüklenen sesi yalnızca işlem süresince geçici dosyada tutar ve hemen siler. `.gitignore` tüm ses uzantılarını dışlar.

---

## 1. Backend

Gereksinim: **Python 3.11 veya 3.12**. ffmpeg kurmaya gerek yok (PyAV kendi kopyasını getirir).

### Windows (PowerShell)

```powershell
cd demo\src\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
# "running scripts is disabled" hatası alırsanız bir kez:
#   Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### macOS (Terminal)

```bash
cd demo/src/backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

İlk açılışta Whisper `small` modeli (~480 MB) indirilir. Bu birkaç dakika sürebilir. Sonraki açılışlarda model önbellekten yüklenir.

### Kontrol

- `http://localhost:8000/api/health` adresi `{"status":"ok"}` döndürmeli.
- `http://localhost:8000/docs` sayfasından `POST /api/analyze` isteğini bir ses dosyası ve `target_text` ile deneyebilirsiniz.

### Testler

```bash
pytest -v
```

Testler Whisper'ı mock'lar, bu yüzden model indirmeden saniyeler içinde biter.

### Sunucusuz hızlı deneme

```bash
python dene.py ../ornek-sesler/kayit.wav "Kedi dolabın üstüne çıktı."
```

### Ayarlar (isteğe bağlı ortam değişkenleri)

| Değişken | Varsayılan | Açıklama |
|---|---|---|
| `WHISPER_MODEL` | `small` | Hızlı geliştirme için `tiny` veya `base` |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Virgülle ayrılmış izinli adresler |

### API özeti

`POST /api/analyze` (multipart/form-data)

| Alan | Tür | Açıklama |
|---|---|---|
| `audio` | dosya | webm, wav veya m4a (en fazla 10 MB) |
| `target_text` | metin | Okunması beklenen metin |
| `threshold` | sayı, isteğe bağlı | 0–100 arası benzerlik eşiği, varsayılan 80 |

Örnek cevap:

```json
{
  "transcript": "Kedi kalabın",
  "words": [
    {"target": "Kedi", "spoken": "Kedi", "status": "correct", "score": 100.0, "syllables": ["Ke", "di"]},
    {"target": "dolabın", "spoken": "kalabın", "status": "substituted", "score": 71.4, "syllables": ["do", "la", "bın"]},
    {"target": "üstüne", "spoken": null, "status": "omitted", "score": 0.0, "syllables": ["üs", "tü", "ne"]}
  ],
  "inserted": [],
  "summary": {"accuracy": 33.3, "correct": 1, "substituted": 1, "omitted": 1, "inserted": 0}
}
```

- `status` alanı `correct`, `substituted` (yanlış okunmuş) veya `omitted` (atlanmış) değerlerinden birini alır.
- Fazladan okunan kelimeler `inserted` listesinde yer alır.
- Heceleyerek okunan kelimeler (`kap lum bağa`) tek kelime olarak eşleştirilir.

---

## 2. Frontend

Gereksinim: **Node.js LTS** (20 veya üzeri). Kurulum: Windows'ta `winget install OpenJS.NodeJS.LTS`, macOS'ta `brew install node` veya https://nodejs.org adresinden LTS sürümü. Kurulumdan sonra terminali/VS Code'u yeniden açın.

Backend `http://localhost:8000` adresinde çalışıyor olmalı.

### Windows (PowerShell)

```powershell
cd demo\src\frontend
npm install
copy .env.example .env
npm run dev
```

### macOS (Terminal)

```bash
cd demo/src/frontend
npm install
cp .env.example .env
npm run dev
```

Tarayıcıda `http://localhost:5173` adresini açın. Mikrofon izni yalnızca `localhost` veya `https` üzerinde çalışır.

- `.env` içindeki `VITE_API_URL` backend adresidir. Değiştirdiyseniz `npm run dev` komutunu yeniden başlatın.
- Port 5173 sabittir, çünkü backend'in CORS ayarı bu porta göre yapıldı.

### Örnek okuma simülasyonu

`public/sample-audio/` klasörüne metnin kimliğiyle adlandırılmış bir ses dosyası koyun (örneğin `dolap.wav`; ayrıntılar o klasörün README dosyasında). Okuma ekranının köşesinde "Örnek Okuma Simüle Et" butonu çıkar. Buton bu dosyayı gerçek `POST /api/analyze` isteğine gönderir.

### Diğer komutlar

| Komut | Açıklama |
|---|---|
| `npm run build` | Tip kontrolü + üretim derlemesi (`dist/`) |
| `npm run preview` | Derlenmiş sürümü yerelde sunar |
| `npm run lint` | oxlint ile kod kontrolü |

### Ekranlar

1. **Metin seçimi:** 3 kısa hikâye.
2. **Okuma:** büyük punto metin, "Okumaya Başla / Bitir" butonu, kayıt göstergesi. Kayıt en fazla 60 saniye sürer.
3. **Sonuç:** kelimeler renk, ikon ve alt çizgiyle gösterilir:
   - ✓ yeşil düz çizgi: okundu
   - ↺ turuncu dalgalı çizgi: birlikte bakalım
   - ○ gri kesikli çizgi: atlandı

   Turuncu veya gri kelimeye dokunulduğunda renkli heceler görünür. Cihazda Türkçe (tr-TR) ses yüklüyse "Yavaşça dinle" butonu da çıkar.
