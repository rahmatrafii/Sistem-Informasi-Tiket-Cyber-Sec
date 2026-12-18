import Link from 'next/link';
import {ArrowLeft,Info} from 'lucide-react';
import {requirePageActor} from '@/lib/authorization';
import {campusSettings} from '@/lib/db/incidents';
import {categories} from '@/lib/validation';
import {ActionForm,FieldError} from '@/components/ui/action-form';
import {createIncidentAction} from '@/app/actions/incidents';
import {EvidenceInput} from '@/components/evidence-input';
import {evidenceLimitMiB} from '@/lib/image-validation';

export default async function CreateTicketPage() {
  const limit=evidenceLimitMiB();
  await requirePageActor();const campus=await campusSettings();
  return <div className="mx-auto max-w-2xl space-y-6">
    <Link href="/lapor/dashboard" className="text-link inline-flex min-h-10 items-center gap-2"><ArrowLeft aria-hidden size={16}/>Kembali ke laporan saya</Link>
    <div><p className="page-eyebrow">Ruang kerja / Laporan baru</p><h1>Buat Laporan Insiden</h1><p className="page-description">Ceritakan kejadian yang Anda alami agar tim dapat menindaklanjutinya.</p></div>
    <div className="surface">
      <details className="mb-6 rounded-xl border border-[#ded8f5] bg-[#f8f6fe] text-sm">
        <summary className="disclosure"><Info aria-hidden size={17} className="shrink-0"/>Panduan kategori dan bantuan</summary>
        <div className="border-t border-[#ded8f5] p-4 leading-relaxed">
          <ul className="list-disc space-y-2 pl-5"><li>Phishing / Penipuan: pesan atau tautan yang menipu dan meminta data.</li><li>Akun Diretas / Akses Ilegal: akun dipakai tanpa izin.</li><li>Malware / Virus: dugaan perangkat atau berkas berbahaya.</li><li>Website Error / Defaced: gangguan atau perubahan situs tanpa izin.</li><li>Kebocoran Data: data terpapar kepada pihak yang tidak berhak.</li><li>Lainnya: jelaskan kejadian jika kategori belum sesuai.</li></ul>
          <p className="mt-3">Jangan sertakan sandi, OTP atau secret. Kontak bantuan: {campus.support_contact||'belum ditetapkan pengelola'}. Jam layanan: {campus.service_hours||'belum ditetapkan pengelola'}.</p>
        </div>
      </details>
      <ActionForm action={createIncidentAction} submitLabel="Kirim Laporan" className="report-form">
        <input type="hidden" name="request_key" value={crypto.randomUUID()}/>
        <label className="block" htmlFor="title">Judul laporan (10–150 karakter)</label>
        <input className="block w-full" id="title" name="title" aria-describedby="title-error" required minLength={10} maxLength={150}/><FieldError name="title"/>
        <label className="block" htmlFor="category">Kategori insiden</label>
        <select className="block w-full" id="category" name="category" required><option value="">Pilih kategori</option>{categories.map(c=><option key={c}>{c}</option>)}</select>
        <label className="block" htmlFor="incident_time">Waktu kejadian ({campus.timezone})</label>
        <input className="block w-full" id="incident_time" name="incident_time" type="datetime-local"/>
        <label className="flex min-h-8 w-fit cursor-pointer items-center gap-2.5 font-medium"><input type="checkbox" name="incident_time_unknown"/>Tidak diketahui</label>
        <label className="block" htmlFor="description">Deskripsi kejadian (20–5.000 karakter)</label>
        <textarea className="block w-full" id="description" name="description" aria-describedby="description-error" required minLength={20} maxLength={5000} rows={6}/><FieldError name="description"/>
        <label className="block" htmlFor="evidence">Lampiran screenshot (opsional)</label>
        <EvidenceInput limit={limit}/>
        <p id="evidence-hint" className="text-sm text-muted-foreground">JPEG, PNG, atau WebP statis hingga {limit} MiB dan 25 megapiksel. Jika unggah gagal setelah tiket tersimpan, ulangi dengan isian dan gambar yang sama.</p>
      </ActionForm>
    </div>
  </div>;
}
