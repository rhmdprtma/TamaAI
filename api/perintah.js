const karyawan = [
  ['Riset Tren', 'Cari angle paling menarik dan berpotensi viral. Maksimal 2 kalimat.'],
  ['Penulis Naskah', 'Buat naskah video TikTok 30 detik dari hasil riset. Awali dengan hook 3 detik.'],
  ['Voice Over', 'Ubah naskah jadi teks bersih siap dibacakan suara AI, tanpa emoji dan tanda kurung.'],
  ['Editor Video', 'Buat daftar adegan: detik, visual, teks di layar. Maksimal 5 adegan.'],
  ['Caption', 'Buat caption TikTok singkat plus 5 hashtag.'],
  ['Analis TikTok', 'Nilai potensi viral 1-10 dan kasih 1 saran perbaikan.']
];

async function tanyaAI(peran, tugas, konteks) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || 'gemini-2.5-flash'}:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text:
          `Kamu karyawan TamaAI sebagai ${peran}. Tugasmu: ${tugas}\n\nKonteks kerja tim sejauh ini:\n${konteks}\n\nJawab dalam bahasa Indonesia santai, langsung hasil kerjamu saja.` }] }]
      })
    }
  );
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Gagal mikir, coba lagi.';
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST saja' });
  const topik = req.body?.topik || 'salon Bluetooth';
  let konteks = `Perintah CEO: bikin video TikTok soal ${topik}`;
  const hasil = [];

  for (const [nama, tugas] of karyawan) {
    const jawaban = await tanyaAI(nama, tugas, konteks);
    hasil.push({ nama, jawaban });
    konteks += `\n\n${nama}: ${jawaban}`;
  }
  res.status(200).json({ topik, hasil });
}
