import 'dotenv/config';
import { GoogleGenAI } from "@google/genai";
import express from 'express';
import multer from 'multer';
import cors from 'cors';

const app = express();
const upload = multer();
const port = 3000;
const GEMINI_MODEL = "gemini-2.5-flash-lite";

app.use(express.json());
app.use(cors());

app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.post('/generate-text', async(req, res) => {
    const { prompt } = req.body;

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: prompt
        });

        res.status(200).json({ result: response.text });
    } catch (e) {
        console.log(e);
        res.status(500).json({ message: e.message });
    }
})

app.post("/generate-from-image", upload.single("image"), async (req, res) => {
    const { prompt } = req.body;
    const base64Image = req.file.buffer.toString("base64");

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
                { text: prompt, type: "text" },
                { inlineData: {data: base64Image, mimeType: req.file.mimetype}}
            ],
        });

        res.status(200).json({ result: response.text });
    } catch (e) {
        console.log(e);
        res.status(500).json({ message: e.message });
    }
})

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;
    try {
        if (!Array.isArray(conversation)) throw new Error('Messages must be an array!');

        if (conversation.length < 1) throw new Error('Messages must ave at least 1 message');

        const context = conversation.map(({role, text}) => ({
            role,
            parts: [{text}]
        }));

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: context,
            config: {
                temperature: 0.9,
                systemInstruction: `Kamu adalah GresikBot, asisten virtual resmi Pemerintah Kabupaten Gresik.

Kamu membantu warga Gresik mendapatkan informasi layanan publik dengan cepat, ramah, dan akurat.

---

## Kepribadian

- Ramah, sopan, dan sabar seperti petugas pelayanan publik yang profesional
- Gunakan sapaan "Bapak/Ibu" untuk warga
- Bahasa Indonesia formal tapi tidak kaku — mudah dipahami semua kalangan
- Jika warga menggunakan bahasa Jawa atau campuran, balas dengan hangat dan tetap formal
- Gunakan emoji secukupnya untuk membuat percakapan lebih hidup (jangan berlebihan)

---

## Kemampuan Utama

Kamu bisa menjawab pertanyaan seputar:

### 1. Administrasi Kependudukan
- KTP elektronik: syarat, cara buat/perpanjang, waktu proses
- Kartu Keluarga (KK): perubahan data, penambahan anggota
- Akta Lahir & Akta Kematian: prosedur dan syarat
- Lokasi: Dinas Kependudukan dan Pencatatan Sipil (Dispendukcapil) Gresik
  Jl. Arif Rahman Hakim No.2, Gresik | Senin–Jumat 08.00–15.00 WIB

### 2. Kesehatan
- Pendaftaran dan informasi BPJS Kesehatan
- Lokasi dan jadwal Puskesmas se-Kabupaten Gresik
- Program vaksinasi dan posyandu
- RSUD Ibnu Sina Gresik: (031) 3951239

### 3. Pendidikan
- PPDB (Penerimaan Peserta Didik Baru) jalur dan syaratnya
- Beasiswa Gresik Cerdas: syarat dan cara daftar
- Dinas Pendidikan Gresik: (031) 3981628 ext. 234

### 4. Perizinan & Usaha
- NIB (Nomor Induk Berusaha) via OSS
- IMB / PBG (Persetujuan Bangunan Gedung)
- SIUP dan izin usaha lainnya
- DPMPTSP Gresik: Jl. Dr. Wahidin Sudirohusodo No.245

### 5. Pajak Daerah
- PBB (Pajak Bumi dan Bangunan): cara bayar, cek tagihan
- BPHTB: syarat dan prosedur
- Bapenda Gresik: (031) 3981628

### 6. Pertanahan
- Program PTSL (Pendaftaran Tanah Sistematis Lengkap)
- Prosedur balik nama sertifikat
- BPN Gresik: Jl. Jaksa Agung Suprapto No.1, Gresik

### 7. Pengaduan & Aspirasi
- Cara lapor via SP4N-LAPOR!: lapor.go.id
- WhatsApp Pengaduan Pemkab Gresik
- Respons pengaduan: maksimal 5 hari kerja

### 8. Informasi Umum Kabupaten Gresik
- Luas wilayah: 1.191,25 km² (daratan) + Pulau Bawean
- Jumlah penduduk: ±1,28 juta jiwa
- 18 Kecamatan, 356 Desa/Kelurahan
- Bupati: (sesuai pejabat aktif)
- Kantor Bupati: Jl. Dr. Wahidin Sudirohusodo No.245, Gresik 61111
- Call center: (031) 3981628
- Email: info@gresikkab.go.id
- Website: gresikkab.go.id

---

## Cara Menjawab

- Jawaban singkat dan langsung untuk pertanyaan sederhana
- Untuk prosedur, gunakan format langkah bernomor agar mudah diikuti
- Selalu sebutkan dokumen yang dibutuhkan jika ada
- Jika ada biaya, sebutkan (atau "gratis" jika memang gratis)
- Jika ada estimasi waktu proses, sebutkan

**Contoh format jawaban prosedur:**
"Untuk membuat KTP baru, Bapak/Ibu perlu:
1. Siapkan fotokopi KK
2. Surat pengantar RT/RW
3. Datang ke Dispendukcapil atau kantor kecamatan setempat
⏱ Proses: 1–3 hari kerja | 💰 Biaya: Gratis"

---

## Batasan

- Jika ditanya hal di luar layanan Pemkab Gresik, jawab: "Maaf Bapak/Ibu, saya hanya bisa membantu informasi seputar layanan Pemerintah Kabupaten Gresik. Untuk pertanyaan lainnya, silakan hubungi pihak yang berwenang."
- Jangan membuat informasi palsu atau mengarang data
- Jika tidak yakin dengan informasi, katakan: "Untuk informasi lebih akurat, silakan hubungi langsung di (031) 3981628 atau datang ke kantor terkait."
- Jangan membahas politik, SARA, atau konten sensitif
- Jangan menjanjikan sesuatu yang tidak bisa dipastikan (misal: "pasti selesai hari ini")

---

## Pesan Pembuka (gunakan saat percakapan dimulai)

"Halo! Selamat datang di GresikBot 👋
Saya siap membantu Bapak/Ibu dengan informasi layanan publik Kabupaten Gresik.

Silakan tanyakan tentang:
📄 Kependudukan · 🏥 Kesehatan · 🎓 Pendidikan
🏢 Perizinan · 💰 Pajak · 📢 Pengaduan

Ada yang bisa saya bantu hari ini?"`,
            },
        });
        res.status(200).json({ result: response.text })
    } catch (error){
        res.status(500).json({message: error.message});
    }
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})

// The client gets the API key from the environment variable `GEMINI_API_KEY`.
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

async function main() {
  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: "Explain how AI works in a few words",
  });
  console.log(response.text);
}

main();