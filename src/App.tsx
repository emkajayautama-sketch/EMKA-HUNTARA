/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Building2,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Compass,
  Download,
  ExternalLink,
  Eye,
  FileCheck,
  FilePenLine,
  FileSpreadsheet,
  FileText,
  Filter,
  HardHat,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  MapPin,
  Menu,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  Save,
  Scan,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  Users,
  X,
  ZoomIn
} from 'lucide-react';
import {
  savePhotoToDb,
  getAllPhotosFromDb,
  deletePhotoFromDb,
  clearAllPhotosFromDb,
  StoredPhoto
} from './utils/photoStorage';
import {
  stampWatermarkOnPhoto,
  getLiveGpsCoordinates
} from './utils/watermark';

interface Recipient {
  id?: string;
  no: number;
  nama: string;
  no_rt: string;
  desa: string;
  kecamatan: string;
  vendor: string;
  no_unit: string;
  status: string;
  catatan?: string;
  nik?: string;
  luasLahan?: string;
}

interface PhotoRecord {
  id: string;
  recipientId: string;
  progres: '0%' | '50%' | '100%';
  photographer: string;
  caption: string;
  lat: string;
  lng: string;
  accuracy?: string;
  takenAt: string;
  utama?: boolean;
  imageDataUrl?: string;
  recipientName?: string;
  recipientUnit?: string;
  recipientDesa?: string;
  recipientKecamatan?: string;
}

interface DenahChange {
  id?: string;
  recipientId: string;
  nama: string;
  tempatLahir: string;
  tanggalLahir: string;
  nik: string;
  alamat: string;
  hp: string;
  alasan: string;
  jenis: string[];
  jenisLainnya: string;
  denahAwalKet: string;
  denahUsulanKet: string;
  dokumenKet: string;
  tanggalSurat: string;
  lokasiTandaTangan: string;
  namaMenyatakan: string;
  status: 'Diajukan' | 'Disetujui' | 'Ditolak' | 'Sudah Dibangun Sesuai Perubahan';
  catatanAdmin: string;
  sudahTandaTangan: boolean;
}

const INITIAL_SETTINGS = {
  paket: 'Pekerjaan Pembangunan Huntara Type Single / In-Situ',
  lokasi: 'Kabupaten Nagekeo, Kecamatan Aesesa & Wolowea',
  desa: 'Marapokot, Mbay I, Mbay II, Wae Kokak, Tonggurambang, Nggolotono, Anakoli, Tendakinde, Tendakoto, Tendakoro',
  pelaksana: 'CV. EMKA UTAMA',
  alamatVendor: 'Depan Polsek Mauponggo, Kelurahan Mauponggo, Kec. Mauponggo, Kab. Nagekeo',
  tahun: '2026',
  jumlah: '59 Unit',
  nomorKontrak: '027/SPK/BPBD-NGK/RR-HUNTARA/II/2026',
  ppkNama: 'Yohanes B. Dapa, ST',
  ppkNip: '19790412 200604 1 012',
  direkturNama: 'Muhammad Kasim, ST',
  pengawasNama: 'PT. ARCHI GRAHA CONSULTANT'
};

const PROGRESS_ITEMS: Record<string, string[]> = {
  '0%': [
    'Pembersihan & Perataan Lahan',
    'Pengukuran & Bouwplank Titik Nol',
    'Pondasi Umpak & Pedestal Beton'
  ],
  '50%': [
    'Rangka Utama Baja Ringan C-75',
    'Rangka Atap & Pemasangan Spandek',
    'Pemasangan Dinding GRC Board',
    'Pengecoran Lantai Rabat Beton',
    'Rangka Sekat Kamar Tidur & Kamar Mandi',
    'Rangka Kanopi Teras Depan'
  ],
  '100%': [
    'Pemasangan Pintu & Jendela Aluminium',
    'Instalasi Kelistrikan & Penerangan',
    'Instalasi Sanitasi & Kloset Jongkok',
    'Pemasangan Tangki Septictank Biotank',
    'Finishing Cat & Pembersihan Akhir'
  ]
};

const CHANGE_TYPES = [
  'WC/Kamar Mandi dipindah ke belakang / luar',
  'WC/Kamar Mandi dibuat di dalam rumah',
  'Kamar tidur diperbesar / ditarik ke samping',
  'Kamar tidur dipindah ke bagian belakang',
  'Dapur diperluas / dipindah',
  'Ruang tamu diperluas',
  'Perubahan posisi pintu utama (menyesuaikan kontur tanah)',
  'Lainnya (isi sendiri)'
];

const RAW_RECIPIENTS: [number, string, string, string, string][] = [
  [1, 'Iswadi Ahmad Suele', '008', 'Marapokot', 'Aesesa'],
  [2, 'Mawardi Jaka', '006', 'Marapokot', 'Aesesa'],
  [3, 'Ferdinandus Bernabas', '010', 'Marapokot', 'Aesesa'],
  [4, 'Daud Mauge', '003', 'Marapokot', 'Aesesa'],
  [5, 'Fransiskus Ubue', '009', 'Marapokot', 'Aesesa'],
  [6, 'Ilham Suraid Madit', '003', 'Marapokot', 'Aesesa'],
  [7, 'Bambang Ahmad Suele', '008', 'Marapokot', 'Aesesa'],
  [8, 'Kaharudin', '004', 'Marapokot', 'Aesesa'],
  [9, 'Salma Pua Sambi', '005', 'Marapokot', 'Aesesa'],
  [10, 'Zaenal Akbar', '001', 'Marapokot', 'Aesesa'],
  [11, 'Andrias Pea', '016', 'Marapokot', 'Aesesa'],
  [12, 'Adeo Datius Yungman', '003', 'Marapokot', 'Aesesa'],
  [13, 'Laurensius Bera', '010', 'Marapokot', 'Aesesa'],
  [14, 'Kansius Jego', '010', 'Marapokot', 'Aesesa'],
  [15, 'Rohman', '020', 'Mbay I', 'Aesesa'],
  [16, 'Wawan Suwantoro', '017', 'Mbay I', 'Aesesa'],
  [17, 'Siti Hamidah', '019', 'Mbay I', 'Aesesa'],
  [18, 'Nur Ramadhoan Ningsih', '017', 'Mbay I', 'Aesesa'],
  [19, 'Yusuf Bakir', '017', 'Mbay I', 'Aesesa'],
  [20, 'Hanafisahe', '021', 'Mbay I', 'Aesesa'],
  [21, 'Ishak Abdul Karim', '017', 'Mbay I', 'Aesesa'],
  [22, 'Ratna Dendung Buana', '030', 'Mbay I', 'Aesesa'],
  [23, 'Siti Hawa Ahmad', '019', 'Mbay I', 'Aesesa'],
  [24, 'Saiful Mugrab', '017', 'Mbay I', 'Aesesa'],
  [25, 'Maria Yasnita Lado', '017', 'Mbay I', 'Aesesa'],
  [26, 'Nayek Kuga', '017', 'Mbay I', 'Aesesa'],
  [27, 'Amran Laitt', '017', 'Mbay I', 'Aesesa'],
  [28, 'Muh. Fauzan Nazir', '017', 'Wae Kokak', 'Aesesa'],
  [29, 'Krisogonus Soba', '014', 'Wae Kokak', 'Aesesa'],
  [30, 'Razmus Kadher', '006', 'Wae Kokak', 'Aesesa'],
  [31, 'Yohanes Jea', '006', 'Wae Kokak', 'Aesesa'],
  [32, 'Martinus Mite', '010', 'Wae Kokak', 'Aesesa'],
  [33, 'Syarifudin Nur', '009', 'Wae Kokak', 'Aesesa'],
  [34, 'Melkior Duaning', '016', 'Wae Kokak', 'Aesesa'],
  [35, 'Hardiyanto Bajo', '006', 'Tonggurambang', 'Aesesa'],
  [36, 'Sarif Sidjho', '003', 'Tonggurambang', 'Aesesa'],
  [37, 'Hasnita Podie', '003', 'Tonggurambang', 'Aesesa'],
  [38, 'Sarifudin Separ', '010', 'Tonggurambang', 'Aesesa'],
  [39, 'Yahya Lendes', '011', 'Tonggurambang', 'Aesesa'],
  [40, 'Abas Wio', '012', 'Tonggurambang', 'Aesesa'],
  [41, 'Ardians Necri', '013', 'Mbay II', 'Aesesa'],
  [42, 'Finensius Doko', '014', 'Mbay II', 'Aesesa'],
  [43, 'Hamidah Nanga', '013', 'Mbay II', 'Aesesa'],
  [44, 'Wilhelmus Setu', '013', 'Mbay II', 'Aesesa'],
  [45, 'Yahya Pengkur', '009', 'Mbay II', 'Aesesa'],
  [46, 'Alfonsius Norca', '005', 'Mbay II', 'Aesesa'],
  [47, 'Robertus Anos Lede', '009', 'Mbay II', 'Aesesa'],
  [48, 'Kristus Ebbao', '005', 'Mbay II', 'Aesesa'],
  [49, 'Emilia Mila', '013', 'Nggolotono', 'Aesesa'],
  [50, 'Markus Umbu Taru', '012', 'Nggolotono', 'Aesesa'],
  [51, 'Niksonus Deni', '002', 'Anakoli', 'Wolowea'],
  [52, 'Kristoforus Jupe', '003', 'Anakoli', 'Wolowea'],
  [53, 'Stevanus Ndaun', '006', 'Anakoli', 'Wolowea'],
  [54, 'Herlina', '005', 'Tendakinde', 'Wolowea'],
  [55, 'La Ace', '010', 'Tendakinde', 'Wolowea'],
  [56, 'La Huyadin', '010', 'Tendakinde', 'Wolowea'],
  [57, 'Sanjuddin', '010', 'Tendakinde', 'Wolowea'],
  [58, 'Agustinus Cena', '005', 'Tendakoto', 'Wolowea'],
  [59, 'Pius Goa', '005', 'Tendakoro', 'Wolowea']
];

const STORAGE_KEYS = {
  SETTINGS: 'emka_settings_v3',
  RECIPIENTS: 'emka_recipients_v3',
  PHOTOS: 'emka_photos_meta_v3',
  DENAH: 'emka_denah_v3'
};

const DEFAULT_RECIPIENTS: Recipient[] = RAW_RECIPIENTS.map(([no, nama, no_rt, desa, kecamatan]) => ({
  id: `emka-unit-${no}`,
  no,
  nama,
  no_rt,
  desa,
  kecamatan,
  vendor: 'CV. EMKA UTAMA',
  no_unit: `INSITU NOMOR ${String(no).padStart(2, '0')}`,
  status: no <= 14 ? '50%' : no <= 20 ? '0%' : 'Belum',
  catatan: no === 3 ? 'Kontur tanah lereng, pondasi ditinggikan' : '',
  nik: `531601${String(10000000 + no * 1234).slice(0, 10)}`,
  luasLahan: '6 x 8 m'
}));

export default function App() {
  const [currentTab, setCurrentTab] = useState<'dashboard' | 'penerima' | 'detail' | 'lapangan' | 'dokumen' | 'pengaturan'>('dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [recipients, setRecipients] = useState<Recipient[]>(DEFAULT_RECIPIENTS);
  const [photos, setPhotos] = useState<PhotoRecord[]>([]);
  const [denahChanges, setDenahChanges] = useState<DenahChange[]>([]);
  const [selectedRecipientId, setSelectedRecipientId] = useState<string | null>('emka-unit-1');

  // Notifications
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  // Filtering & Search
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedKecamatan, setSelectedKecamatan] = useState<string>('Semua');
  const [selectedDesa, setSelectedDesa] = useState<string>('Semua');
  const [selectedStatus, setSelectedStatus] = useState<string>('Semua');
  const [filterDenahOnly, setFilterDenahOnly] = useState<boolean>(false);

  // Recipient Modal
  const [showRecipientModal, setShowRecipientModal] = useState<boolean>(false);
  const [editingRecipient, setEditingRecipient] = useState<Recipient | null>(null);
  const [recipientForm, setRecipientForm] = useState<Recipient>({
    no: 1,
    nama: '',
    no_rt: '',
    desa: 'Marapokot',
    kecamatan: 'Aesesa',
    vendor: 'CV. EMKA UTAMA',
    no_unit: '',
    status: 'Belum',
    catatan: '',
    nik: '',
    luasLahan: '6 x 8 m'
  });

  // Denah Modal & Letter Preview
  const [showDenahModal, setShowDenahModal] = useState<boolean>(false);
  const [editingDenah, setEditingDenah] = useState<DenahChange | null>(null);
  const [denahForm, setDenahForm] = useState<DenahChange>(createDefaultDenah(null));
  const [activeLetter, setActiveLetter] = useState<DenahChange | null>(null);

  // CSV Import/Export
  const [csvText, setCsvText] = useState<string>('');
  const [showCsvInput, setShowCsvInput] = useState<boolean>(false);

  // Field Mode (Mandor Lapangan)
  const [fieldUnlocked, setFieldUnlocked] = useState<boolean>(true); // default true for immediate field ease of use
  const [fieldPass, setFieldPass] = useState<string>('LAPANGAN123');
  const [fieldSelectedUnitId, setFieldSelectedUnitId] = useState<string>('emka-unit-1');
  const [fieldPhotographer, setFieldPhotographer] = useState<string>('Surveyor CV. EMKA UTAMA');
  const [fieldCaption, setFieldCaption] = useState<string>('');

  // Direct Mobile Camera Workflow State
  const [isProcessingPhoto, setIsProcessingPhoto] = useState<boolean>(false);
  const [processingStatusText, setProcessingStatusText] = useState<string>('');
  const [activeCameraModal, setActiveCameraModal] = useState<{ recipient: Recipient; stage: '0%' | '50%' | '100%' } | null>(null);
  const [capturedPreviewPhoto, setCapturedPreviewPhoto] = useState<PhotoRecord | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<PhotoRecord | null>(null);

  // Document view mode
  const [docViewMode, setDocViewMode] = useState<'satu' | 'semua'>('satu');

  function createDefaultDenah(recipient: Recipient | null): DenahChange {
    return {
      recipientId: recipient?.id || '',
      nama: recipient?.nama || '',
      tempatLahir: 'Nagekeo',
      tanggalLahir: '1985-05-12',
      nik: recipient?.nik || '5316010000000001',
      alamat: recipient ? `${recipient.desa}, Kecamatan ${recipient.kecamatan}, Kabupaten Nagekeo` : '',
      hp: '081234567890',
      alasan: 'Mengingat kondisi tanah lereng dan kenyamanan keluarga, posisi toilet dipindah ke sisi belakang dan pintu masuk disesuaikan dengan akses jalan setapak.',
      jenis: ['WC/Kamar Mandi dipindah ke belakang / luar', 'Perubahan posisi pintu utama (menyesuaikan kontur tanah)'],
      jenisLainnya: '',
      denahAwalKet: 'Denah standar Huntara Tipe Single BNPB (Toilet di samping dalam, pintu depan simetris)',
      denahUsulanKet: 'Toilet ditarik 1.5 meter ke belakang, bukaan pintu utama digeser 80 cm ke kanan',
      dokumenKet: 'Fotokopi KTP & Surat Pernyataan Persetujuan Tetangga terlampir',
      tanggalSurat: new Date().toISOString().slice(0, 10),
      lokasiTandaTangan: recipient?.desa || 'Marapokot',
      namaMenyatakan: recipient?.nama || '',
      status: 'Disetujui',
      catatanAdmin: 'Disetujui tim teknis dan konsultan pengawas. Tidak melebihi batas anggaran dan luas bangunan standar.',
      sudahTandaTangan: true
    };
  }

  // Load from IndexedDB and LocalStorage
  useEffect(() => {
    loadAllData();
  }, []);

  async function loadAllData() {
    try {
      // 1. Settings
      const savedSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (savedSettings) {
        setSettings(prev => ({ ...prev, ...JSON.parse(savedSettings) }));
      }

      // 2. Recipients
      const savedRecipients = localStorage.getItem(STORAGE_KEYS.RECIPIENTS);
      if (savedRecipients) {
        const parsed = JSON.parse(savedRecipients);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setRecipients(parsed);
        } else {
          setRecipients(DEFAULT_RECIPIENTS);
          localStorage.setItem(STORAGE_KEYS.RECIPIENTS, JSON.stringify(DEFAULT_RECIPIENTS));
        }
      } else {
        setRecipients(DEFAULT_RECIPIENTS);
        localStorage.setItem(STORAGE_KEYS.RECIPIENTS, JSON.stringify(DEFAULT_RECIPIENTS));
      }

      // 3. Load Photos from IndexedDB
      const dbPhotos = await getAllPhotosFromDb();
      if (dbPhotos && dbPhotos.length > 0) {
        setPhotos(dbPhotos as PhotoRecord[]);
      } else {
        // Fallback or seed basic meta
        const savedPhotosMeta = localStorage.getItem(STORAGE_KEYS.PHOTOS);
        if (savedPhotosMeta) {
          try {
            setPhotos(JSON.parse(savedPhotosMeta));
          } catch {
            setPhotos([]);
          }
        }
      }

      // 4. Denah
      const savedDenah = localStorage.getItem(STORAGE_KEYS.DENAH);
      if (savedDenah) {
        setDenahChanges(JSON.parse(savedDenah));
      } else {
        const seedDenah = [createDefaultDenah(DEFAULT_RECIPIENTS[2])];
        setDenahChanges(seedDenah);
        localStorage.setItem(STORAGE_KEYS.DENAH, JSON.stringify(seedDenah));
      }
    } catch (e) {
      console.error(e);
      setErrorMsg('Gagal memuat basis data lokal.');
    }
  }

  // Auto clear notifications
  useEffect(() => {
    if (successMsg) {
      const t = setTimeout(() => setSuccessMsg(''), 5000);
      return () => clearTimeout(t);
    }
  }, [successMsg]);

  // Derived lists
  const kecamatanList = useMemo(() => ['Semua', ...Array.from(new Set(recipients.map(r => r.kecamatan))).filter(Boolean)], [recipients]);
  const desaList = useMemo(() => {
    let list = recipients;
    if (selectedKecamatan !== 'Semua') {
      list = list.filter(r => r.kecamatan === selectedKecamatan);
    }
    return ['Semua', ...Array.from(new Set(list.map(r => r.desa))).filter(Boolean)];
  }, [recipients, selectedKecamatan]);

  const denahMap = useMemo(() => {
    const map = new Map<string, DenahChange[]>();
    for (const d of denahChanges) {
      if (!map.has(d.recipientId)) map.set(d.recipientId, []);
      map.get(d.recipientId)!.push(d);
    }
    return map;
  }, [denahChanges]);

  const recipientsWithDenahSet = useMemo(() => new Set(denahChanges.map(d => d.recipientId)), [denahChanges]);

  const filteredRecipients = useMemo(() => {
    return recipients.filter(r => {
      const q = searchTerm.toLowerCase();
      const matchSearch =
        !searchTerm ||
        r.nama.toLowerCase().includes(q) ||
        r.no_unit.toLowerCase().includes(q) ||
        r.desa.toLowerCase().includes(q) ||
        r.kecamatan.toLowerCase().includes(q) ||
        (r.nik && r.nik.includes(q)) ||
        (r.no_rt && r.no_rt.includes(q));

      const matchKec = selectedKecamatan === 'Semua' || r.kecamatan === selectedKecamatan;
      const matchDesa = selectedDesa === 'Semua' || r.desa === selectedDesa;
      const matchStatus = selectedStatus === 'Semua' || r.status === selectedStatus;
      const matchDenah = !filterDenahOnly || recipientsWithDenahSet.has(r.id || '');

      return matchSearch && matchKec && matchDesa && matchStatus && matchDenah;
    });
  }, [recipients, searchTerm, selectedKecamatan, selectedDesa, selectedStatus, filterDenahOnly, recipientsWithDenahSet]);

  const currentRecipient = useMemo(() => {
    return recipients.find(r => r.id === selectedRecipientId) || recipients[0] || null;
  }, [recipients, selectedRecipientId]);

  const fieldCurrentRecipient = useMemo(() => {
    return recipients.find(r => r.id === fieldSelectedUnitId) || recipients[0] || null;
  }, [recipients, fieldSelectedUnitId]);

  // Overall Stats
  const stats = useMemo(() => {
    const total = recipients.length;
    const belum = recipients.filter(r => r.status === 'Belum').length;
    const nol = recipients.filter(r => r.status === '0%').length;
    const lima = recipients.filter(r => r.status === '50%').length;
    const seratus = recipients.filter(r => r.status === '100%').length;
    const lengkap = recipients.filter(r => r.status === 'Lengkap').length;
    const cekUlang = recipients.filter(r => r.catatan && r.catatan.trim().length > 0).length;

    const denahTotal = denahChanges.length;
    const uniqueDenahUnits = new Set(denahChanges.map(d => d.recipientId)).size;
    const denahDisetujui = denahChanges.filter(d => d.status === 'Disetujui').length;
    const denahDiajukan = denahChanges.filter(d => d.status === 'Diajukan').length;
    const denahDibangun = denahChanges.filter(d => d.status === 'Sudah Dibangun Sesuai Perubahan').length;
    const denahDitolak = denahChanges.filter(d => d.status === 'Ditolak').length;

    const weightedPoints = belum * 0 + nol * 5 + lima * 50 + (seratus + lengkap) * 100;
    const overallProgressPercent = total > 0 ? (weightedPoints / (total * 100)) * 100 : 0;

    return {
      total,
      belum,
      nol,
      lima,
      seratus,
      lengkap,
      cekUlang,
      denahTotal,
      uniqueDenahUnits,
      denahDisetujui,
      denahDiajukan,
      denahDibangun,
      denahDitolak,
      overallProgressPercent: Math.round(overallProgressPercent * 10) / 10
    };
  }, [recipients, denahChanges]);

  // Handlers
  function handleSaveSettings() {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    setSuccessMsg('Pengaturan proyek dan identitas kontrak berhasil diperbarui.');
  }

  function handleSaveRecipient(e: React.FormEvent) {
    e.preventDefault();
    if (!recipientForm.nama.trim()) {
      setErrorMsg('Nama penerima wajib diisi.');
      return;
    }

    let updatedList: Recipient[];
    if (editingRecipient && editingRecipient.id) {
      updatedList = recipients.map(r => r.id === editingRecipient.id ? { ...recipientForm, id: editingRecipient.id } : r);
      setSuccessMsg(`Data penerima "${recipientForm.nama}" berhasil diperbarui.`);
    } else {
      const newId = `emka-unit-custom-${Date.now()}`;
      const newRec: Recipient = { ...recipientForm, id: newId };
      updatedList = [...recipients, newRec].sort((a, b) => a.no - b.no);
      setSuccessMsg(`Penerima baru "${recipientForm.nama}" berhasil ditambahkan.`);
    }

    setRecipients(updatedList);
    localStorage.setItem(STORAGE_KEYS.RECIPIENTS, JSON.stringify(updatedList));
    setShowRecipientModal(false);
  }

  function handleDeleteRecipient(id?: string) {
    if (!id) return;
    if (confirm('Yakin ingin menghapus data penerima ini?')) {
      const updated = recipients.filter(r => r.id !== id);
      setRecipients(updated);
      localStorage.setItem(STORAGE_KEYS.RECIPIENTS, JSON.stringify(updated));
      setSuccessMsg('Penerima berhasil dihapus.');
      if (selectedRecipientId === id && updated.length > 0) {
        setSelectedRecipientId(updated[0].id || null);
      }
    }
  }

  function handleSetStatus(recipient: Recipient, newStatus: string) {
    const updatedRec = { ...recipient, status: newStatus };
    const updatedList = recipients.map(r => r.id === recipient.id ? updatedRec : r);
    setRecipients(updatedList);
    localStorage.setItem(STORAGE_KEYS.RECIPIENTS, JSON.stringify(updatedList));
    setSuccessMsg(`Status ${recipient.no_unit} diperbarui menjadi ${newStatus}.`);
  }

  /**
   * DIRECT MOBILE CAMERA CAPTURE WORKFLOW:
   * 1. Captures live image from smartphone rear camera
   * 2. Reads live GPS coordinates of Nagekeo location
   * 3. Draws canvas watermark with Contractor, Recipient Name, Unit, RT/Desa, GPS, Timestamp
   * 4. Stores directly into IndexedDB mapped to that recipient
   * 5. Updates recipient status and shows immediate confirmation
   */
  async function handleCaptureCameraPhoto(
    file: File,
    targetRecipient: Recipient,
    stage: '0%' | '50%' | '100%',
    customCaption?: string
  ) {
    setIsProcessingPhoto(true);
    setProcessingStatusText('Mengunci sinyal satelit GPS & memproses foto...');

    try {
      // 1. Fetch live GPS coordinates
      const gps = await getLiveGpsCoordinates();

      setProcessingStatusText('Mencetak watermark resmi CV. EMKA UTAMA & koordinat GPS...');

      // 2. Stamp watermark on canvas
      const watermarkedDataUrl = await stampWatermarkOnPhoto(file, {
        recipientName: targetRecipient.nama,
        recipientUnit: targetRecipient.no_unit,
        no_rt: targetRecipient.no_rt,
        desa: targetRecipient.desa,
        kecamatan: targetRecipient.kecamatan,
        progres: stage,
        photographer: fieldPhotographer || 'Surveyor CV. EMKA UTAMA',
        caption: customCaption || (stage === '0%' ? 'Bouwplank & Umpak Pondasi' : stage === '50%' ? 'Rangka Baja Ringan & Atap Spandek' : 'Finishing, Sanitasi & Siap Huni'),
        lat: gps.lat,
        lng: gps.lng,
        accuracy: gps.accuracy,
        takenAt: new Date()
      });

      // 3. Construct Photo Record
      const newPhoto: PhotoRecord = {
        id: `photo-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        recipientId: targetRecipient.id || '',
        progres: stage,
        photographer: fieldPhotographer || 'Surveyor CV. EMKA UTAMA',
        caption: customCaption || (stage === '0%' ? 'Bouwplank & Umpak Pondasi' : stage === '50%' ? 'Rangka Baja Ringan & Atap Spandek' : 'Finishing, Sanitasi & Siap Huni'),
        lat: gps.lat,
        lng: gps.lng,
        accuracy: gps.accuracy,
        takenAt: new Date().toISOString(),
        utama: true,
        imageDataUrl: watermarkedDataUrl,
        recipientName: targetRecipient.nama,
        recipientUnit: targetRecipient.no_unit,
        recipientDesa: targetRecipient.desa,
        recipientKecamatan: targetRecipient.kecamatan
      };

      // 4. Save into IndexedDB for persistent storage
      await savePhotoToDb(newPhoto as StoredPhoto);

      // 5. Update state
      const updatedPhotos = [newPhoto, ...photos.filter(p => !(p.recipientId === targetRecipient.id && p.progres === stage))];
      setPhotos(updatedPhotos);

      // Also persist light metadata to localStorage
      try {
        const lightMeta = updatedPhotos.map(({ imageDataUrl, ...rest }) => rest);
        localStorage.setItem(STORAGE_KEYS.PHOTOS, JSON.stringify(lightMeta.slice(0, 100)));
      } catch (e) {
        console.warn('LocalStorage meta save skipped:', e);
      }

      // 6. Advance recipient progress status if appropriate
      let targetNewStatus = targetRecipient.status;
      if (stage === '100%') targetNewStatus = '100%';
      else if (stage === '50%' && (targetRecipient.status === 'Belum' || targetRecipient.status === '0%')) targetNewStatus = '50%';
      else if (stage === '0%' && targetRecipient.status === 'Belum') targetNewStatus = '0%';

      if (targetNewStatus !== targetRecipient.status) {
        const updatedRecs = recipients.map(r => r.id === targetRecipient.id ? { ...r, status: targetNewStatus } : r);
        setRecipients(updatedRecs);
        localStorage.setItem(STORAGE_KEYS.RECIPIENTS, JSON.stringify(updatedRecs));
      }

      setSuccessMsg(`Foto ${stage} untuk ${targetRecipient.nama} (${targetRecipient.no_unit}) berhasil disimpan & terverifikasi!`);
      setCapturedPreviewPhoto(newPhoto);
      setActiveCameraModal(null);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(`Gagal memproses foto: ${err.message || err}`);
    } finally {
      setIsProcessingPhoto(false);
      setProcessingStatusText('');
    }
  }

  async function handleDeletePhoto(photoId: string) {
    if (confirm('Hapus foto verifikasi ini dari database?')) {
      await deletePhotoFromDb(photoId);
      const updated = photos.filter(p => p.id !== photoId);
      setPhotos(updated);
      try {
        const lightMeta = updated.map(({ imageDataUrl, ...rest }) => rest);
        localStorage.setItem(STORAGE_KEYS.PHOTOS, JSON.stringify(lightMeta.slice(0, 100)));
      } catch (e) {}
      setSuccessMsg('Foto verifikasi berhasil dihapus.');
      if (lightboxPhoto?.id === photoId) setLightboxPhoto(null);
    }
  }

  function handleSaveDenah(e: React.FormEvent) {
    e.preventDefault();
    if (!denahForm.nama.trim() || !denahForm.alasan.trim()) {
      setErrorMsg('Nama pemohon dan alasan perubahan denah wajib diisi.');
      return;
    }
    let updated: DenahChange[];
    if (editingDenah && editingDenah.id) {
      updated = denahChanges.map(d => d.id === editingDenah.id ? { ...denahForm, id: editingDenah.id } : d);
      setSuccessMsg('Surat permohonan perubahan denah berhasil diperbarui.');
    } else {
      const newD: DenahChange = { ...denahForm, id: `denah-${Date.now()}` };
      updated = [newD, ...denahChanges];
      setSuccessMsg('Surat permohonan perubahan denah berhasil dibuat.');
    }
    setDenahChanges(updated);
    localStorage.setItem(STORAGE_KEYS.DENAH, JSON.stringify(updated));
    setShowDenahModal(false);
  }

  function handleDeleteDenah(id?: string) {
    if (!id) return;
    if (confirm('Hapus berkas permohonan perubahan denah ini?')) {
      const updated = denahChanges.filter(d => d.id !== id);
      setDenahChanges(updated);
      localStorage.setItem(STORAGE_KEYS.DENAH, JSON.stringify(updated));
      setSuccessMsg('Surat perubahan denah dihapus.');
    }
  }

  function handleResetTo59() {
    if (confirm('Reset ulang data penerima ke 59 unit standar CV. EMKA UTAMA? Perubahan kustom akan dikembalikan ke awal.')) {
      setRecipients(DEFAULT_RECIPIENTS);
      localStorage.setItem(STORAGE_KEYS.RECIPIENTS, JSON.stringify(DEFAULT_RECIPIENTS));
      setSuccessMsg('Data 59 penerima standar berhasil dipulihkan.');
    }
  }

  function exportRecipientsCsv() {
    const headers = ['No', 'Nama Penerima', 'NIK', 'RT', 'Desa/Kelurahan', 'Kecamatan', 'Nomor Unit', 'Status Fisik', 'Catatan'];
    const rows = filteredRecipients.map(r => [
      r.no,
      `"${r.nama.replace(/"/g, '""')}"`,
      `"${r.nik || ''}"`,
      `"${r.no_rt}"`,
      `"${r.desa}"`,
      `"${r.kecamatan}"`,
      `"${r.no_unit}"`,
      `"${r.status}"`,
      `"${(r.catatan || '').replace(/"/g, '""')}"`
    ]);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    downloadBlob('Data_Penerima_Huntara_Nagekeo_EMKA.csv', csv);
  }

  function exportRekapBapCsv() {
    const headers = [
      'No', 'Nomor Unit', 'Nama Penerima', 'Desa/Kelurahan', 'Kecamatan', 'Status Fisik',
      'Foto 0%', 'Foto 50%', 'Foto 100%', 'Total Foto', 'Status Perubahan Denah', 'Alasan Perubahan', 'Status Verifikasi BAP'
    ];
    const rows = filteredRecipients.map(r => {
      const recPhotos = photos.filter(p => p.recipientId === r.id);
      const p0 = recPhotos.filter(p => p.progres === '0%').length;
      const p50 = recPhotos.filter(p => p.progres === '50%').length;
      const p100 = recPhotos.filter(p => p.progres === '100%').length;
      const recDenah = denahMap.get(r.id || '') || [];
      const isComplete = p0 > 0 && p50 > 0 && p100 > 0;

      return [
        r.no,
        `"${r.no_unit}"`,
        `"${r.nama.replace(/"/g, '""')}"`,
        `"${r.desa}"`,
        `"${r.kecamatan}"`,
        `"${r.status}"`,
        p0,
        p50,
        p100,
        recPhotos.length,
        recDenah.length > 0 ? `"${recDenah[0].status}"` : '"Standar"',
        recDenah.length > 0 ? `"${recDenah[0].alasan.replace(/"/g, '""')}"` : '""',
        isComplete ? '"SIAP PENCAIRAN"' : '"PROSES VERIFIKASI"'
      ];
    });
    const csv = '\uFEFF' + [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    downloadBlob('Rekapitulasi_BAP_Pencairan_Huntara_59_Unit.csv', csv);
  }

  function downloadBlob(filename: string, content: string) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.setAttribute('download', filename);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function downloadBase64Image(dataUrl: string, filename: string) {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.setAttribute('download', filename);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  // Unit navigation in Detail View
  function handleNavigateUnit(direction: 'prev' | 'next') {
    if (!currentRecipient) return;
    const currentIndex = recipients.findIndex(r => r.id === currentRecipient.id);
    if (currentIndex === -1) return;
    let nextIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
    if (nextIndex < 0) nextIndex = recipients.length - 1;
    if (nextIndex >= recipients.length) nextIndex = 0;
    setSelectedRecipientId(recipients[nextIndex].id || null);
  }

  // Unit navigation in Field Mode
  function handleFieldNavigateUnit(direction: 'prev' | 'next') {
    if (!fieldCurrentRecipient) return;
    const currentIndex = recipients.findIndex(r => r.id === fieldCurrentRecipient.id);
    if (currentIndex === -1) return;
    let nextIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
    if (nextIndex < 0) nextIndex = recipients.length - 1;
    if (nextIndex >= recipients.length) nextIndex = 0;
    setFieldSelectedUnitId(recipients[nextIndex].id || 'emka-unit-1');
  }

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-row">
      {/* PROCESSING OVERLAY (FOR CAMERA CAPTURE & WATERMARKING) */}
      {isProcessingPhoto && (
        <div className="fixed inset-0 z-50 bg-black/75 flex flex-col items-center justify-center p-4 text-white">
          <div className="relative flex items-center justify-center">
            <RefreshCw className="animate-spin text-orange-500" size={54} />
            <Camera className="absolute text-white" size={24} />
          </div>
          <h3 className="mt-4 text-lg font-extrabold text-white">
            Memproses Foto Kamera HP
          </h3>
          <p className="mt-1 text-sm text-slate-200 text-center max-w-sm">
            {processingStatusText || 'Sedang mengunci sinyal GPS & mencetak watermark resmi...'}
          </p>
          <span className="mt-3 text-xs text-orange-300 font-mono-numbers">
            Mohon jangan tutup aplikasi sejenak
          </span>
        </div>
      )}

      {/* MOBILE BACKDROP OVERLAY */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 md:hidden transition-opacity"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* LEFT SIDEBAR (CLEAN, UNCLUTTERED, PROFESSIONAL) */}
      <aside
        className={`fixed md:sticky top-0 bottom-0 left-0 z-50 md:z-30 w-64 lg:w-72 bg-[#0B2246] text-white flex flex-col h-screen border-r border-[#163668] transition-transform duration-300 ease-in-out no-print shrink-0 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => {
              setCurrentTab('dashboard');
              setMobileSidebarOpen(false);
            }}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--orange)] shadow-sm">
              <Building2 className="text-white" size={22} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm font-extrabold tracking-tight text-white leading-tight truncate">
                  CV. EMKA UTAMA
                </h1>
                <span className="rounded bg-orange-500/25 px-1 py-0.2 text-[9px] font-extrabold text-orange-300 uppercase">
                  Huntara
                </span>
              </div>
              <p className="text-[11px] text-slate-300 font-medium truncate">
                Kabupaten Nagekeo
              </p>
            </div>
          </div>

          <button
            onClick={() => setMobileSidebarOpen(false)}
            className="md:hidden text-slate-400 hover:text-white p-1 rounded"
          >
            <X size={18} />
          </button>
        </div>

        {/* Quick Action in Sidebar */}
        <div className="p-3 border-b border-white/10 bg-[#071731]">
          <button
            onClick={() => {
              setCurrentTab('lapangan');
              setMobileSidebarOpen(false);
            }}
            className={`w-full btn ${
              currentTab === 'lapangan' ? 'bg-orange-600 text-white shadow-md' : 'btn-orange'
            } !py-2.5 text-xs font-bold flex items-center justify-center gap-2`}
          >
            <Camera size={16} />
            <span>Kamera Cepat Lapangan</span>
          </button>
        </div>

        {/* Navigation Menu Links */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <div>
            <span className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-2">
              Menu Utama
            </span>
            <nav className="space-y-1">
              {[
                { id: 'dashboard', label: 'Ringkasan Eksekutif', icon: LayoutDashboard },
                { id: 'lapangan', label: 'Kamera Lapangan (HP)', icon: Camera, highlightBadge: 'GPS' },
                { id: 'penerima', label: 'Daftar Penerima', icon: Users, badge: recipients.length },
                { id: 'detail', label: 'Detail & Verifikasi', icon: Compass },
                { id: 'dokumen', label: 'Berita Acara & BAP', icon: FileCheck },
              ].map(tab => {
                const Icon = tab.icon;
                const active = currentTab === tab.id || (tab.id === 'penerima' && currentTab === 'detail');
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setCurrentTab(tab.id as any);
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between rounded-lg px-3 py-2.5 text-xs font-bold transition-all text-left ${
                      active
                        ? 'bg-[var(--orange)] text-white shadow-sm font-extrabold'
                        : 'text-slate-200 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon size={16} className={active ? 'text-white' : 'text-slate-300'} />
                      <span>{tab.label}</span>
                    </div>
                    {tab.badge !== undefined && (
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-mono-numbers ${
                        active ? 'bg-white/25 text-white' : 'bg-white/15 text-slate-200'
                      }`}>
                        {tab.badge}
                      </span>
                    )}
                    {tab.highlightBadge && (
                      <span className="rounded bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 text-[9.5px] font-extrabold uppercase font-mono-numbers">
                        {tab.highlightBadge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div>
            <span className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-2">
              Sistem & Kontrak
            </span>
            <nav className="space-y-1">
              <button
                onClick={() => {
                  setCurrentTab('pengaturan');
                  setMobileSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs font-bold transition-all text-left ${
                  currentTab === 'pengaturan'
                    ? 'bg-[var(--orange)] text-white shadow-sm font-extrabold'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Settings size={16} className={currentTab === 'pengaturan' ? 'text-white' : 'text-slate-300'} />
                <span>Pengaturan Proyek</span>
              </button>
            </nav>
          </div>
        </div>

        {/* Sidebar Footer Info */}
        <div className="p-3 border-t border-white/10 bg-[#071731] text-[11px] text-slate-300 space-y-1">
          <div className="flex items-center gap-1.5 text-emerald-400 font-semibold font-mono-numbers">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Sinkronisasi Offline Aktif</span>
          </div>
          <p className="text-[10px] text-slate-400 truncate">
            SPK: {settings.nomorKontrak}
          </p>
          <p className="text-[10px] text-slate-400">
            59 Unit (Aesesa 50 • Wolowea 9)
          </p>
        </div>
      </aside>

      {/* RIGHT MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Sleek Minimal Top Navbar */}
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 h-14 sm:h-16 px-4 sm:px-6 flex items-center justify-between no-print shadow-xs">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 -ml-1"
              title="Buka Menu Sidebar"
            >
              <Menu size={20} />
            </button>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 leading-tight truncate">
                {currentTab === 'dashboard' && 'Ringkasan Eksekutif Proyek'}
                {currentTab === 'lapangan' && 'Kamera Langsung Lapangan (HP & GPS)'}
                {currentTab === 'penerima' && 'Daftar Penerima Huntara (59 Unit)'}
                {currentTab === 'detail' && 'Detail Verifikasi & Geotagging'}
                {currentTab === 'dokumen' && 'Berita Acara & Dokumen Pencairan BAP'}
                {currentTab === 'pengaturan' && 'Pengaturan Kontrak & Proyek'}
              </h2>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                CV. EMKA UTAMA • Pembangunan Huntara Type Single / In-Situ Kab. Nagekeo
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentTab('dokumen')}
              className="btn btn-ghost text-xs !py-1.5 !px-3 hidden sm:flex items-center gap-1.5"
            >
              <Printer size={14} />
              <span>Cetak BAP</span>
            </button>
            <button
              onClick={() => setCurrentTab('lapangan')}
              className="btn btn-orange text-xs !py-1.5 !px-3 flex items-center gap-1.5 shadow-sm"
            >
              <Camera size={14} />
              <span className="hidden sm:inline">Kamera HP</span>
            </button>
          </div>
        </header>

        {/* NOTIFICATIONS */}
        <div className="w-full px-4 sm:px-6 pt-4">
          {errorMsg && (
            <div className="mb-4 flex items-center justify-between rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-900 shadow-sm animate-fadeIn">
              <div className="flex items-center gap-2">
                <ShieldAlert className="text-red-600 shrink-0" size={18} />
                <span>{errorMsg}</span>
              </div>
              <button onClick={() => setErrorMsg('')} className="text-red-700 hover:text-red-900">
                <X size={16} />
              </button>
            </div>
          )}
          {successMsg && (
            <div className="mb-4 flex items-center justify-between rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900 shadow-sm animate-fadeIn">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="text-emerald-600 shrink-0" size={18} />
                <span>{successMsg}</span>
              </div>
              <button onClick={() => setSuccessMsg('')} className="text-emerald-700 hover:text-emerald-900">
                <X size={16} />
              </button>
            </div>
          )}
        </div>

        {/* MAIN CONTAINER */}
        <main className="flex-1 px-4 sm:px-6 py-4 sm:py-6 max-w-7xl w-full mx-auto">

        {/* TAB 1: KAMERA CEPAT LAPANGAN (DIRECT PHONE CAMERA TO BENEFICIARY) */}
        {currentTab === 'lapangan' && (
          <div className="max-w-2xl mx-auto space-y-5">
            {/* Field Header */}
            <div className="card p-5 bg-gradient-to-r from-[#0B2246] to-[#163668] text-white shadow-sm border-slate-700">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-orange-500 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                      Moda Langsung Lapangan
                    </span>
                    <span className="text-xs text-emerald-400 font-mono-numbers flex items-center gap-1 font-bold">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      GPS Sensor Siap
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                    Kamera Geotagging per Penerima
                  </h2>
                  <p className="text-xs text-slate-300">
                    Foto langsung dari kamera HP akan otomatis dicap identitas warga & titik GPS, langsung tersimpan di laporan masing-masing penerima tanpa tertukar.
                  </p>
                </div>
              </div>
            </div>

            {/* BENEFICIARY CONVEYOR & SELECTOR */}
            {fieldCurrentRecipient && (
              <div className="card p-5 bg-white border-2 border-orange-400 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[var(--orange)] px-2.5 py-1 text-xs font-mono-numbers font-black text-white shadow-sm">
                      {fieldCurrentRecipient.no_unit}
                    </span>
                    <span className="text-xs font-mono-numbers font-bold text-slate-500">
                      #{String(fieldCurrentRecipient.no).padStart(2, '0')} dari {recipients.length}
                    </span>
                  </div>

                  {/* Previous / Next Unit Buttons for fast field walking */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleFieldNavigateUnit('prev')}
                      className="btn btn-ghost text-xs !py-1 !px-2.5"
                      title="Penerima Sebelumnya"
                    >
                      <ChevronLeft size={16} /> Prev
                    </button>
                    <button
                      onClick={() => handleFieldNavigateUnit('next')}
                      className="btn btn-navy text-xs !py-1 !px-2.5"
                      title="Penerima Berikutnya"
                    >
                      Next <ChevronRight size={16} />
                    </button>
                  </div>
                </div>

                {/* Big Beneficiary Identity Banner */}
                <div className="rounded-xl bg-orange-50/60 p-4 border border-orange-200 space-y-1">
                  <span className="text-[11px] font-bold text-orange-800 uppercase tracking-wider block">
                    Penerima Bantuan Terkunci:
                  </span>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">
                    {fieldCurrentRecipient.nama}
                  </h3>
                  <p className="text-xs text-slate-700 font-medium">
                    RT {fieldCurrentRecipient.no_rt || '-'} • Desa {fieldCurrentRecipient.desa}, Kecamatan {fieldCurrentRecipient.kecamatan}, Kab. Nagekeo
                  </p>
                  <p className="text-[11px] font-mono-numbers text-slate-500">
                    NIK: {fieldCurrentRecipient.nik || '531601...'} &nbsp;|&nbsp; Status Fisik: <strong className="text-orange-700">{fieldCurrentRecipient.status}</strong>
                  </p>
                </div>

                {/* Quick Dropdown Selector if wanting to jump to another unit */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 block">
                    Atau Lompat ke Unit Penerima Lain:
                  </label>
                  <select
                    className="field font-bold text-xs"
                    value={fieldSelectedUnitId}
                    onChange={e => setFieldSelectedUnitId(e.target.value)}
                  >
                    {recipients.map(r => {
                      const recPhotos = photos.filter(p => p.recipientId === r.id);
                      return (
                        <option key={r.id || r.no} value={r.id}>
                          #{String(r.no).padStart(2, '0')} — {r.nama} ({r.no_unit} • {r.desa}) — [{recPhotos.length} Foto]
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Surveyor Name */}
                <div className="text-xs">
                  <label className="font-bold text-slate-700 block mb-1">Nama Petugas / Mandor</label>
                  <input
                    className="field text-xs"
                    value={fieldPhotographer}
                    onChange={e => setFieldPhotographer(e.target.value)}
                    placeholder="Nama petugas lapangan"
                  />
                </div>

                {/* 3 LARGE CAMERA STAGE PANELS */}
                <div className="space-y-3 pt-2">
                  <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider block">
                    Pilih Tahapan Foto untuk Penerima Ini:
                  </span>

                  {(['0%', '50%', '100%'] as const).map(stage => {
                    const existingPhoto = photos.find(p => p.recipientId === fieldCurrentRecipient.id && p.progres === stage);
                    const isTaken = !!existingPhoto;

                    return (
                      <div
                        key={stage}
                        className={`rounded-xl border-2 p-4 transition-all ${
                          isTaken
                            ? 'border-emerald-300 bg-emerald-50/40'
                            : 'border-slate-200 bg-white hover:border-orange-300'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            <span className={`rounded px-2 py-0.5 text-xs font-mono-numbers font-extrabold ${
                              isTaken ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-white'
                            }`}>
                              TAHAP {stage}
                            </span>
                            <span className="font-bold text-slate-900 text-sm">
                              {stage === '0%' ? 'Pondasi & Bouwplank' : stage === '50%' ? 'Rangka Baja & Atap' : 'Finishing & Sanitasi'}
                            </span>
                          </div>

                          <span className={`badge ${isTaken ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                            {isTaken ? '✔ Sudah Tersimpan' : 'Belum Ada Foto'}
                          </span>
                        </div>

                        {/* If photo exists: show preview thumbnail with watermark */}
                        {isTaken && existingPhoto && (
                          <div className="mb-3 flex items-center gap-3 bg-white p-2.5 rounded-lg border border-emerald-200">
                            {existingPhoto.imageDataUrl ? (
                              <img
                                src={existingPhoto.imageDataUrl}
                                alt="Watermarked"
                                className="h-16 w-24 object-cover rounded shadow-sm border border-slate-200 cursor-pointer"
                                onClick={() => setLightboxPhoto(existingPhoto)}
                              />
                            ) : (
                              <div className="h-16 w-24 bg-slate-900 rounded flex items-center justify-center text-white text-[10px] font-mono-numbers">
                                GEOTAG OK
                              </div>
                            )}

                            <div className="text-xs space-y-0.5 flex-1 min-w-0">
                              <p className="font-bold text-slate-900 truncate">{existingPhoto.caption}</p>
                              <p className="text-[11px] font-mono-numbers text-slate-600">
                                GPS: {existingPhoto.lat}, {existingPhoto.lng}
                              </p>
                              <p className="text-[10px] text-slate-400">
                                {new Date(existingPhoto.takenAt).toLocaleString('id-ID')}
                              </p>
                              <div className="flex gap-3 pt-1">
                                {existingPhoto.imageDataUrl && (
                                  <button
                                    onClick={() => setLightboxPhoto(existingPhoto)}
                                    className="text-orange-600 font-bold hover:underline text-[11px] flex items-center gap-1"
                                  >
                                    <ZoomIn size={12} /> Pratinjau Foto
                                  </button>
                                )}
                                <button
                                  onClick={() => handleDeletePhoto(existingPhoto.id)}
                                  className="text-red-600 font-bold hover:underline text-[11px]"
                                >
                                  Hapus
                                </button>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* BIG DIRECT PHONE CAMERA TRIGGER */}
                        <label
                          className={`btn w-full !py-3.5 text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-all ${
                            isTaken
                              ? 'btn-line !border-emerald-600 !text-emerald-800 hover:!bg-emerald-50'
                              : 'btn-orange'
                          }`}
                        >
                          <Camera size={20} />
                          <span>
                            {isTaken
                              ? `Ambil Ulang Foto Kamera ${stage}`
                              : `Jepret Kamera HP Tahap ${stage}`}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            capture="environment"
                            className="hidden"
                            onChange={e => {
                              const file = e.target.files?.[0];
                              if (file && fieldCurrentRecipient) {
                                handleCaptureCameraPhoto(file, fieldCurrentRecipient, stage);
                              }
                              e.target.value = '';
                            }}
                          />
                        </label>
                      </div>
                    );
                  })}
                </div>

                {/* BOTTOM CONVEYOR: NEXT BENEFICIARY */}
                <div className="pt-4 border-t border-slate-200">
                  <button
                    onClick={() => handleFieldNavigateUnit('next')}
                    className="btn btn-navy w-full !py-3.5 text-sm font-extrabold flex items-center justify-center gap-2 shadow-md"
                  >
                    <span>Lanjut ke Penerima Berikutnya →</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: DASHBOARD */}
        {currentTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Top Project Banner */}
            <div className="card border-slate-200 bg-gradient-to-r from-[#0B2246] to-[#163668] p-6 text-white shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-3xl space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-orange-500 px-2 py-0.5 text-xs font-extrabold uppercase tracking-wider text-white">
                      Proyek Strategis Pemkab Nagekeo
                    </span>
                    <span className="text-xs text-slate-300 font-mono-numbers">Tahun Anggaran {settings.tahun}</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-snug">
                    {settings.paket}
                  </h2>
                  <p className="text-sm text-slate-200">
                    <strong className="text-white">Wilayah Penanganan:</strong> Kecamatan Aesesa (50 Unit) & Kecamatan Wolowea (9 Unit) • Total 59 Unit
                  </p>
                  <p className="text-xs text-slate-300">
                    <strong className="text-slate-100">Kontraktor Pelaksana:</strong> {settings.pelaksana} &nbsp;|&nbsp;
                    <strong className="text-slate-100"> Pengawas:</strong> {settings.pengawasNama}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button onClick={() => setCurrentTab('lapangan')} className="btn btn-orange text-xs">
                    <Camera size={15} /> Buka Kamera HP Lapangan
                  </button>
                  <button onClick={exportRekapBapCsv} className="btn btn-ghost !bg-white/10 !text-white !border-white/20 hover:!bg-white/20 text-xs">
                    <Download size={15} /> Unduh Rekap BAP
                  </button>
                </div>
              </div>
            </div>

            {/* KPI STATS ROW */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                { label: 'Total Bantuan', count: stats.total, sub: '59 Unit Insitu', color: 'text-slate-900', border: 'border-slate-200', bg: 'bg-white' },
                { label: 'Belum Mulai', count: stats.belum, sub: `${Math.round((stats.belum / (stats.total || 1)) * 100)}% dari total`, color: 'text-slate-600', border: 'border-slate-200', bg: 'bg-white' },
                { label: 'Progres 0%', count: stats.nol, sub: 'Titik Nol / Pondasi', color: 'text-amber-600', border: 'border-amber-200', bg: 'bg-amber-50/40' },
                { label: 'Progres 50%', count: stats.lima, sub: 'Rangka & Atap Spandek', color: 'text-blue-600', border: 'border-blue-200', bg: 'bg-blue-50/40' },
                { label: 'Progres 100%', count: stats.seratus, sub: 'Finishing & Sanitasi', color: 'text-indigo-600', border: 'border-indigo-200', bg: 'bg-indigo-50/40' },
                { label: 'Siap Pencairan', count: stats.lengkap, sub: 'Verifikasi BAP Lengkap', color: 'text-emerald-600', border: 'border-emerald-200', bg: 'bg-emerald-50/40' },
              ].map((card, idx) => (
                <div key={idx} className={`card p-4 ${card.bg} ${card.border}`}>
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{card.label}</span>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className={`text-3xl font-extrabold font-mono-numbers tracking-tight ${card.color}`}>
                      {card.count}
                    </span>
                    <span className="text-xs text-slate-400">Unit</span>
                  </div>
                  <p className="mt-1 text-[11.5px] text-slate-500 font-medium">{card.sub}</p>
                </div>
              ))}
            </div>

            {/* PROGRESS & PERUBAHAN DENAH SECTION */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="card p-5 lg:col-span-2 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      Bobot Kemajuan Fisik Kumulatif
                    </h3>
                    <p className="text-xs text-slate-500">
                      Kalkulasi bobot teknis lapangan (0% = 5% pondasi, 50% = 50% struktur, 100% = 100% siap huni)
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-extrabold font-mono-numbers text-[var(--orange)]">
                      {stats.overallProgressPercent}%
                    </span>
                    <span className="text-xs font-bold text-slate-500">dari 100%</span>
                  </div>
                </div>

                <div className="h-4 w-full rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                  <div
                    className="h-full bg-gradient-to-r from-orange-500 to-amber-500 transition-all duration-700 ease-out"
                    style={{ width: `${Math.min(100, Math.max(0, stats.overallProgressPercent))}%` }}
                  />
                </div>

                <div className="grid sm:grid-cols-3 gap-3 pt-2 text-xs">
                  <div className="rounded-lg border border-slate-200 p-3 bg-slate-50">
                    <p className="font-bold text-slate-700">Tahap I (Pondasi 0%)</p>
                    <p className="mt-1 text-slate-500">Bouwplank, perataan tanah, & cor pedestal</p>
                    <span className="mt-2 inline-block font-mono-numbers font-bold text-amber-700">
                      {stats.nol + stats.lima + stats.seratus + stats.lengkap} Unit Terealisasi
                    </span>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-3 bg-slate-50">
                    <p className="font-bold text-slate-700">Tahap II (Struktur 50%)</p>
                    <p className="mt-1 text-slate-500">Rangka baja ringan C-75 & atap spandek</p>
                    <span className="mt-2 inline-block font-mono-numbers font-bold text-blue-700">
                      {stats.lima + stats.seratus + stats.lengkap} Unit Terealisasi
                    </span>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-3 bg-slate-50">
                    <p className="font-bold text-slate-700">Tahap III (Finishing 100%)</p>
                    <p className="mt-1 text-slate-500">Sanitasi, septictank, & siap huni</p>
                    <span className="mt-2 inline-block font-mono-numbers font-bold text-emerald-700">
                      {stats.seratus + stats.lengkap} Unit Selesai
                    </span>
                  </div>
                </div>
              </div>

              {/* Perubahan Denah Status Card */}
              <div className="card p-5 border-amber-200 bg-amber-50/30 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-amber-800">
                    <FilePenLine size={18} />
                    <h3 className="text-base font-extrabold">Permohonan Perubahan Denah</h3>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Penyesuaian tata ruang atas permintaan warga terdampak (posisi WC luar, kamar tambahan, kontur lereng).
                  </p>

                  <div className="mt-4 space-y-2 text-xs">
                    <div className="flex justify-between items-center py-1 border-b border-amber-200/60">
                      <span className="text-slate-600">Total Unit Mengajukan:</span>
                      <strong className="font-mono-numbers text-slate-900">{stats.uniqueDenahUnits} Unit</strong>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-amber-200/60">
                      <span className="text-emerald-700 font-semibold">Telah Disetujui PPK:</span>
                      <strong className="font-mono-numbers text-emerald-800">{stats.denahDisetujui} Unit</strong>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-amber-200/60">
                      <span className="text-blue-700 font-semibold">Tuntas Sesuai Perubahan:</span>
                      <strong className="font-mono-numbers text-blue-800">{stats.denahDibangun} Unit</strong>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-amber-700 font-semibold">Sedang Ditelaah / Diajukan:</span>
                      <strong className="font-mono-numbers text-amber-800">{stats.denahDiajukan} Unit</strong>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setFilterDenahOnly(true);
                    setCurrentTab('penerima');
                  }}
                  className="btn btn-navy w-full text-xs"
                >
                  Lihat Daftar Unit Perubahan Denah →
                </button>
              </div>
            </div>

            {/* Quick Access List */}
            <div className="card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ClipboardCheck className="text-emerald-600" size={18} />
                  <h3 className="text-base font-extrabold text-slate-900">Akses Cepat Verifikasi Penerima</h3>
                </div>
                <button
                  onClick={() => setCurrentTab('penerima')}
                  className="text-xs font-bold text-[var(--navy)] hover:underline"
                >
                  Buka Semua 59 Unit →
                </button>
              </div>

              <div className="space-y-2">
                {recipients.slice(0, 5).map(r => {
                  const recPhotos = photos.filter(p => p.recipientId === r.id);
                  return (
                    <div
                      key={r.id || r.no}
                      onClick={() => {
                        setSelectedRecipientId(r.id || null);
                        setCurrentTab('detail');
                      }}
                      className="flex items-center justify-between rounded-lg border border-slate-200 p-3 hover:border-orange-400 hover:bg-orange-50/20 cursor-pointer transition-all"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-numbers text-xs font-bold text-slate-500">#{String(r.no).padStart(2, '0')}</span>
                          <span className="font-bold text-slate-900 text-sm">{r.nama}</span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.2 text-[10px] font-mono-numbers font-bold text-slate-600">
                            {r.no_unit}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          RT {r.no_rt} • Desa {r.desa}, Kec. {r.kecamatan}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`badge ${
                          r.status === 'Lengkap' ? 'bg-emerald-100 text-emerald-800' :
                          r.status === '100%' ? 'bg-indigo-100 text-indigo-800' :
                          r.status === '50%' ? 'bg-blue-100 text-blue-800' :
                          r.status === '0%' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {r.status}
                        </span>
                        <span className="text-[11px] font-mono-numbers text-slate-400 hidden sm:inline">
                          {recPhotos.length} foto
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: DAFTAR PENERIMA (59 UNIT) */}
        {currentTab === 'penerima' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                  Daftar Penerima Bantuan Huntara (59 Unit)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Menampilkan {filteredRecipients.length} dari total {recipients.length} penerima terverifikasi CV. EMKA UTAMA
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button onClick={() => setShowCsvInput(!showCsvInput)} className="btn btn-ghost text-xs">
                  <Upload size={14} /> Import CSV
                </button>
                <button onClick={exportRecipientsCsv} className="btn btn-line text-xs">
                  <Download size={14} /> Export Penerima
                </button>
                <button onClick={exportRekapBapCsv} className="btn btn-line text-xs">
                  <FileSpreadsheet size={14} /> Export Rekap BAP
                </button>
                <button
                  onClick={() => {
                    setEditingRecipient(null);
                    setRecipientForm({
                      no: recipients.length + 1,
                      nama: '',
                      no_rt: '',
                      desa: 'Marapokot',
                      kecamatan: 'Aesesa',
                      vendor: 'CV. EMKA UTAMA',
                      no_unit: `INSITU NOMOR ${String(recipients.length + 1).padStart(2, '0')}`,
                      status: 'Belum',
                      catatan: '',
                      nik: '',
                      luasLahan: '6 x 8 m'
                    });
                    setShowRecipientModal(true);
                  }}
                  className="btn btn-orange text-xs"
                >
                  <Plus size={15} /> Tambah Penerima
                </button>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="card p-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    type="text"
                    className="field !pl-9"
                    placeholder="Cari nama, No Unit, NIK, RT..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                <div>
                  <select
                    className="field"
                    value={selectedKecamatan}
                    onChange={e => {
                      setSelectedKecamatan(e.target.value);
                      setSelectedDesa('Semua');
                    }}
                  >
                    {kecamatanList.map(k => (
                      <option key={k} value={k}>{k === 'Semua' ? 'Semua Kecamatan' : `Kecamatan ${k}`}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <select
                    className="field"
                    value={selectedDesa}
                    onChange={e => setSelectedDesa(e.target.value)}
                  >
                    {desaList.map(d => (
                      <option key={d} value={d}>{d === 'Semua' ? 'Semua Desa / Kelurahan' : `Desa ${d}`}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <select
                    className="field"
                    value={selectedStatus}
                    onChange={e => setSelectedStatus(e.target.value)}
                  >
                    {['Semua', 'Belum', '0%', '50%', '100%', 'Lengkap'].map(st => (
                      <option key={st} value={st}>{st === 'Semua' ? 'Semua Status Fisik' : `Status: ${st}`}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs border-t border-slate-100">
                <label className="flex items-center gap-2 cursor-pointer text-slate-700 font-semibold select-none">
                  <input
                    type="checkbox"
                    className="rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                    checked={filterDenahOnly}
                    onChange={e => setFilterDenahOnly(e.target.checked)}
                  />
                  <span>Hanya tampilkan penerima yang mengajukan Perubahan Denah</span>
                </label>

                {(searchTerm || selectedKecamatan !== 'Semua' || selectedDesa !== 'Semua' || selectedStatus !== 'Semua' || filterDenahOnly) && (
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setSelectedKecamatan('Semua');
                      setSelectedDesa('Semua');
                      setSelectedStatus('Semua');
                      setFilterDenahOnly(false);
                    }}
                    className="text-orange-600 font-bold hover:underline flex items-center gap-1"
                  >
                    <RefreshCw size={12} /> Reset Filter
                  </button>
                )}
              </div>
            </div>

            {/* Recipient Data Table */}
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th className="w-12 text-center">No</th>
                    <th>Nama Penerima</th>
                    <th>Nomor Unit</th>
                    <th>Wilayah Penanganan</th>
                    <th>Foto Geotag (0/50/100)</th>
                    <th>Denah</th>
                    <th>Status Fisik</th>
                    <th className="text-right">Aksi & Kamera</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecipients.map(r => {
                    const hasDenah = recipientsWithDenahSet.has(r.id || '');
                    const recPhotos = photos.filter(p => p.recipientId === r.id);
                    const p0 = recPhotos.some(p => p.progres === '0%');
                    const p50 = recPhotos.some(p => p.progres === '50%');
                    const p100 = recPhotos.some(p => p.progres === '100%');

                    return (
                      <tr key={r.id || r.no} className="hover:bg-slate-50 transition-colors">
                        <td className="text-center font-mono-numbers font-bold text-slate-500">
                          {String(r.no).padStart(2, '0')}
                        </td>
                        <td>
                          <div className="space-y-0.5">
                            <button
                              onClick={() => {
                                setSelectedRecipientId(r.id || null);
                                setCurrentTab('detail');
                              }}
                              className="font-bold text-[var(--navy)] hover:text-orange-600 text-left transition-colors"
                            >
                              {r.nama}
                            </button>
                            <div className="flex items-center gap-2 text-[11px] text-slate-500">
                              <span>RT {r.no_rt || '-'}</span>
                              <span>•</span>
                              <span>NIK: {r.nik || '-'}</span>
                            </div>
                            {r.catatan && (
                              <span className="inline-block rounded bg-amber-50 border border-amber-200 px-1.5 py-0.2 text-[10.5px] font-semibold text-amber-800">
                                ⚠ {r.catatan}
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <span className="font-mono-numbers font-bold text-slate-800 text-xs">
                            {r.no_unit}
                          </span>
                        </td>
                        <td>
                          <div className="text-xs">
                            <span className="font-semibold text-slate-800">{r.desa}</span>
                            <span className="block text-[11px] text-slate-500">Kec. {r.kecamatan}</span>
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`h-2.5 w-2.5 rounded-full ${p0 ? 'bg-emerald-500' : 'bg-slate-200'}`}
                              title={p0 ? 'Foto 0% ada' : 'Foto 0% belum'}
                            />
                            <span
                              className={`h-2.5 w-2.5 rounded-full ${p50 ? 'bg-emerald-500' : 'bg-slate-200'}`}
                              title={p50 ? 'Foto 50% ada' : 'Foto 50% belum'}
                            />
                            <span
                              className={`h-2.5 w-2.5 rounded-full ${p100 ? 'bg-emerald-500' : 'bg-slate-200'}`}
                              title={p100 ? 'Foto 100% ada' : 'Foto 100% belum'}
                            />
                            <span className="text-[11px] font-mono-numbers text-slate-500 ml-1">
                              ({recPhotos.length})
                            </span>
                          </div>
                        </td>
                        <td>
                          {hasDenah ? (
                            <span className="inline-flex items-center gap-1 rounded bg-amber-100 text-amber-900 px-2 py-0.5 text-[11px] font-bold">
                              Modifikasi
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">Standar</span>
                          )}
                        </td>
                        <td>
                          <span className={`badge ${
                            r.status === 'Lengkap' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                            r.status === '100%' ? 'bg-indigo-100 text-indigo-800 border border-indigo-200' :
                            r.status === '50%' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                            r.status === '0%' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                            'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}>
                            {r.status}
                          </span>
                        </td>
                        <td className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            {/* QUICK DIRECT CAMERA MODAL TRIGGER */}
                            <button
                              onClick={() => {
                                setFieldSelectedUnitId(r.id || 'emka-unit-1');
                                setCurrentTab('lapangan');
                              }}
                              className="rounded p-1.5 text-orange-600 hover:bg-orange-100 font-bold flex items-center gap-1 text-xs"
                              title="Buka Kamera HP Langsung untuk Unit Ini"
                            >
                              <Camera size={15} />
                              <span className="hidden sm:inline">Foto</span>
                            </button>
                            <button
                              onClick={() => {
                                setSelectedRecipientId(r.id || null);
                                setCurrentTab('detail');
                              }}
                              className="rounded p-1.5 text-slate-600 hover:bg-slate-100 hover:text-[var(--navy)]"
                              title="Buka Lembar Verifikasi"
                            >
                              <Eye size={15} />
                            </button>
                            <button
                              onClick={() => {
                                setEditingRecipient(r);
                                setRecipientForm(r);
                                setShowRecipientModal(true);
                              }}
                              className="rounded p-1.5 text-slate-600 hover:bg-slate-100 hover:text-[var(--navy)]"
                              title="Edit Biodata Penerima"
                            >
                              <Pencil size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: DETAIL & VERIFIKASI */}
        {currentTab === 'detail' && (
          <div className="space-y-6">
            {!currentRecipient ? (
              <div className="card p-12 text-center space-y-4">
                <Users className="mx-auto text-slate-400" size={48} />
                <h3 className="text-lg font-bold text-slate-800">Belum Ada Penerima yang Dipilih</h3>
                <p className="text-sm text-slate-500">Silakan kembali ke daftar penerima dan pilih salah satu unit.</p>
                <button onClick={() => setCurrentTab('penerima')} className="btn btn-navy">
                  Buka Daftar Penerima
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Navigation Bar between units */}
                <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200">
                  <button onClick={() => setCurrentTab('penerima')} className="btn btn-ghost text-xs">
                    <ChevronLeft size={15} /> Kembali ke Tabel
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleNavigateUnit('prev')}
                      className="btn btn-ghost text-xs !px-2.5"
                      title="Unit Sebelumnya"
                    >
                      <ChevronLeft size={16} /> Sebelumnya
                    </button>
                    <span className="text-xs font-mono-numbers font-bold text-slate-600 px-2">
                      Unit #{String(currentRecipient.no).padStart(2, '0')} dari {recipients.length}
                    </span>
                    <button
                      onClick={() => handleNavigateUnit('next')}
                      className="btn btn-ghost text-xs !px-2.5"
                      title="Unit Selanjutnya"
                    >
                      Selanjutnya <ChevronRight size={16} />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setFieldSelectedUnitId(currentRecipient.id || 'emka-unit-1');
                        setCurrentTab('lapangan');
                      }}
                      className="btn btn-orange text-xs"
                    >
                      <Camera size={14} /> Mode Kamera Lapangan
                    </button>
                    <button
                      onClick={() => {
                        setEditingDenah(null);
                        setDenahForm(createDefaultDenah(currentRecipient));
                        setShowDenahModal(true);
                      }}
                      className="btn btn-line text-xs"
                    >
                      <FilePenLine size={14} /> Surat Denah
                    </button>
                  </div>
                </div>

                {/* Recipient Profile Card */}
                <div className="card overflow-hidden">
                  <div className="bg-[var(--navy)] p-6 text-white">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-[var(--orange)] px-2.5 py-0.5 text-xs font-extrabold font-mono-numbers text-white">
                            {currentRecipient.no_unit}
                          </span>
                          <span className="text-xs text-orange-200 font-semibold">
                            KONTRAK EMKA UTAMA • 2026
                          </span>
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                          {currentRecipient.no ? `${currentRecipient.no}. ` : ''}{currentRecipient.nama}
                        </h2>
                        <p className="text-sm text-slate-200">
                          RT {currentRecipient.no_rt || '-'} • Desa {currentRecipient.desa}, Kecamatan {currentRecipient.kecamatan}, Kab. Nagekeo
                        </p>
                      </div>

                      {/* Status Toggle Box */}
                      <div className="rounded-xl bg-white/10 p-3 border border-white/20 text-right">
                        <span className="text-[11px] font-bold text-slate-300 block mb-1">Status Progres Fisik:</span>
                        <select
                          className="rounded-lg bg-white px-3 py-1.5 text-xs font-extrabold text-slate-900 shadow-sm border border-slate-300 outline-none cursor-pointer"
                          value={currentRecipient.status}
                          onChange={e => handleSetStatus(currentRecipient, e.target.value)}
                        >
                          {['Belum', '0%', '50%', '100%', 'Lengkap'].map(st => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 p-5 text-xs bg-slate-50 border-t border-slate-200">
                    <div>
                      <span className="text-slate-500 font-bold block">Nomor Induk Kependudukan (NIK):</span>
                      <span className="font-mono-numbers font-bold text-slate-800 text-sm">{currentRecipient.nik || '5316010000000000'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-bold block">Dimensi Lahan Tapak:</span>
                      <span className="font-semibold text-slate-800">{currentRecipient.luasLahan || '6 x 8 meter (Tipe Single)'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-bold block">Pelaksana Teknis:</span>
                      <span className="font-semibold text-slate-800">{currentRecipient.vendor}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-bold block">Catatan Lapangan:</span>
                      <span className="font-semibold text-amber-800">{currentRecipient.catatan || 'Kondisi tapak standar'}</span>
                    </div>
                  </div>
                </div>

                {/* Surat Perubahan Denah Status */}
                <div className="card p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                    <div className="flex items-center gap-2">
                      <FilePenLine className="text-orange-600" size={18} />
                      <h3 className="text-base font-extrabold text-slate-900">
                        Surat Pernyataan Perubahan Denah
                      </h3>
                    </div>
                    <button
                      onClick={() => {
                        setEditingDenah(null);
                        setDenahForm(createDefaultDenah(currentRecipient));
                        setShowDenahModal(true);
                      }}
                      className="btn btn-orange text-xs"
                    >
                      <Plus size={14} /> Ajukan Perubahan Baru
                    </button>
                  </div>

                  {denahMap.get(currentRecipient.id || '')?.length ? (
                    <div className="space-y-3">
                      {denahMap.get(currentRecipient.id || '')?.map(d => (
                        <div key={d.id} className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="badge bg-emerald-100 text-emerald-800 border border-emerald-200">
                                {d.status}
                              </span>
                              <span className="text-xs text-slate-500">
                                Dibuat: {d.tanggalSurat} • Lokasi: {d.lokasiTandaTangan}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => setActiveLetter(d)}
                                className="btn btn-navy text-xs !py-1.5"
                              >
                                <Eye size={13} /> Lihat Berkas Resmi
                              </button>
                              <button
                                onClick={() => {
                                  setEditingDenah(d);
                                  setDenahForm(d);
                                  setShowDenahModal(true);
                                }}
                                className="btn btn-ghost text-xs !py-1.5"
                                title="Edit Surat"
                              >
                                <Pencil size={13} />
                              </button>
                              <button
                                onClick={() => handleDeleteDenah(d.id)}
                                className="btn btn-ghost text-xs !py-1.5 !text-red-700 hover:!bg-red-50"
                                title="Hapus Surat"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>

                          <div className="text-xs text-slate-700 space-y-1">
                            <p><strong>Jenis Penyesuaian:</strong> {d.jenis.join(', ') || '-'}</p>
                            <p><strong>Alasan:</strong> {d.alasan}</p>
                            {d.catatanAdmin && (
                              <p className="text-amber-800"><strong>Catatan Pengawas:</strong> {d.catatanAdmin}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">
                      Penerima ini mengikuti denah standar Tipe Single BNPB (belum ada pengajuan perubahan tata ruang).
                    </div>
                  )}
                </div>

                {/* Tahapan Geotagging 3 Tahap with Direct Camera */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">
                        Dokumentasi Geotagging Lapangan (0%, 50%, 100%)
                      </h3>
                      <p className="text-xs text-slate-500">
                        Foto terverifikasi koordinat GPS dan cap resmi CV. EMKA UTAMA untuk {currentRecipient.nama}
                      </p>
                    </div>
                  </div>

                  {/* 3 Stage Panels with Camera Trigger */}
                  {(['0%', '50%', '100%'] as const).map(stage => {
                    const stagePhotos = photos.filter(p => p.recipientId === currentRecipient.id && p.progres === stage);
                    const isPassed = stagePhotos.length > 0;

                    return (
                      <div key={stage} className="card p-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-slate-900 text-base">Tahap {stage}</span>
                              <span className={`badge ${isPassed ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                                {isPassed ? '✔ Foto Terverifikasi' : 'Belum Ada Foto'}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Pekerjaan: {PROGRESS_ITEMS[stage].join(' • ')}
                            </p>
                          </div>

                          {/* DIRECT CAMERA TRIGGER IN DETAIL */}
                          <label className="btn btn-orange text-xs cursor-pointer flex items-center gap-1.5 shadow-sm">
                            <Camera size={15} />
                            <span>Ambil Foto {stage} Lewat Kamera HP</span>
                            <input
                              type="file"
                              accept="image/*"
                              capture="environment"
                              className="hidden"
                              onChange={e => {
                                const file = e.target.files?.[0];
                                if (file && currentRecipient) {
                                  handleCaptureCameraPhoto(file, currentRecipient, stage);
                                }
                                e.target.value = '';
                              }}
                            />
                          </label>
                        </div>

                        {/* Photo Cards Grid */}
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {stagePhotos.map(p => (
                            <div key={p.id} className="rounded-xl border border-slate-300 overflow-hidden shadow-sm bg-white">
                              {p.imageDataUrl ? (
                                <div className="relative group cursor-pointer" onClick={() => setLightboxPhoto(p)}>
                                  <img
                                    src={p.imageDataUrl}
                                    alt={p.caption}
                                    className="w-full aspect-video object-cover"
                                  />
                                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-xs font-bold gap-1">
                                    <ZoomIn size={16} /> Klik untuk Pratinjau Penuh
                                  </div>
                                </div>
                              ) : (
                                <div className="bg-slate-900 aspect-video flex flex-col justify-between p-3 text-white">
                                  <span className="text-[10px] bg-orange-600 px-1.5 py-0.5 rounded font-mono-numbers font-bold">
                                    GEOTAG LOCKED
                                  </span>
                                  <div className="text-[10px] space-y-0.5">
                                    <p className="font-bold">{p.caption}</p>
                                    <p className="text-slate-300 font-mono-numbers">GPS: {p.lat}, {p.lng}</p>
                                  </div>
                                </div>
                              )}

                              <div className="p-3 text-xs space-y-1">
                                <p className="font-bold text-slate-800">{p.caption}</p>
                                <p className="text-[11px] text-slate-500 font-mono-numbers">
                                  GPS: {p.lat}, {p.lng}
                                </p>
                                <p className="text-[10px] text-slate-400">
                                  {new Date(p.takenAt).toLocaleString('id-ID')} • {p.photographer}
                                </p>
                                <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                                  <a
                                    href={`https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-orange-600 font-bold hover:underline flex items-center gap-1 text-[11px]"
                                  >
                                    <ExternalLink size={11} /> Google Maps
                                  </a>
                                  <button
                                    onClick={() => handleDeletePhoto(p.id)}
                                    className="text-red-600 font-bold hover:underline text-[11px]"
                                  >
                                    Hapus
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}

                          {stagePhotos.length === 0 && (
                            <div className="col-span-full rounded-lg border-2 border-dashed border-slate-200 p-8 text-center text-xs text-slate-500">
                              Belum ada foto geotagging tersimpan untuk tahapan {stage}. Klik tombol "Ambil Foto {stage} Lewat Kamera HP" di atas.
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: DOKUMEN PENCAIRAN & BAP */}
        {currentTab === 'dokumen' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 no-print">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                  Format Berita Acara & Dokumen Pencairan
                </h2>
                <p className="text-xs text-slate-500">
                  Laporan resmi kemajuan fisik Huntara dengan foto geotagging tersemat untuk PPK BPBD Kab. Nagekeo
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex rounded-lg border border-slate-200 p-0.5 bg-slate-100">
                  <button
                    onClick={() => setDocViewMode('satu')}
                    className={`rounded px-3 py-1 text-xs font-bold transition-all ${
                      docViewMode === 'satu' ? 'bg-white shadow text-slate-900' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Per-Unit (Lembar BAP)
                  </button>
                  <button
                    onClick={() => setDocViewMode('semua')}
                    className={`rounded px-3 py-1 text-xs font-bold transition-all ${
                      docViewMode === 'semua' ? 'bg-white shadow text-slate-900' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Rekapitulasi 59 Unit
                  </button>
                </div>

                <button onClick={() => window.print()} className="btn btn-navy text-xs">
                  <Printer size={14} /> Cetak / Print PDF
                </button>
                <button onClick={exportRekapBapCsv} className="btn btn-orange text-xs">
                  <Download size={14} /> Export CSV
                </button>
              </div>
            </div>

            {docViewMode === 'satu' && (
              <div className="max-w-xl mx-auto space-y-1 no-print">
                <label className="text-xs font-bold text-slate-700 block">Pilih Unit untuk Dicetak:</label>
                <select
                  className="field font-bold text-xs"
                  value={selectedRecipientId || ''}
                  onChange={e => setSelectedRecipientId(e.target.value)}
                >
                  {recipients.map(r => (
                    <option key={r.id || r.no} value={r.id}>
                      Unit #{String(r.no).padStart(2, '0')} — {r.nama} ({r.no_unit} • {r.desa})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* DOCUMENT PRINT CONTAINER */}
            <div className="space-y-8">
              {docViewMode === 'semua' ? (
                /* REKAPITULASI RESMI 59 UNIT */
                <article className="doc p-8 sm:p-12 space-y-6">
                  <div className="kop">
                    <p className="text-xs font-bold tracking-widest text-slate-600 uppercase">
                      PEMERINTAH KABUPATEN NAGEKEO
                    </p>
                    <p className="text-sm font-black tracking-widest text-slate-900 uppercase">
                      BADAN PENANGGULANGAN BENCANA DAERAH (BPBD)
                    </p>
                    <p className="text-[11px] text-slate-600">
                      Kompleks Kantor Bupati Nagekeo, Mbay, Nusa Tenggara Timur • Kode Pos 86472
                    </p>
                    <h3 className="mt-3 text-base font-black text-slate-900 uppercase tracking-tight">
                      BERITA ACARA VERIFIKASI KEMAJUAN PEKERJAAN FISIK HUNTARA (59 UNIT)
                    </h3>
                    <p className="text-xs font-mono-numbers text-slate-600">
                      Nomor: 027/BA-VERIF/BPBD-NGK/{settings.tahun} &nbsp;|&nbsp; Tanggal: {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>

                  <div className="text-xs text-slate-700 space-y-1">
                    <p><strong>Paket Pekerjaan:</strong> {settings.paket}</p>
                    <p><strong>Nomor SPK:</strong> {settings.nomorKontrak}</p>
                    <p><strong>Kontraktor Pelaksana:</strong> {settings.pelaksana}</p>
                    <p><strong>Wilayah:</strong> Kecamatan Aesesa (50 Unit) & Kecamatan Wolowea (9 Unit)</p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="text-xs">
                      <thead>
                        <tr>
                          <th className="w-8">No</th>
                          <th>Nomor Unit</th>
                          <th>Nama Penerima</th>
                          <th>Desa</th>
                          <th>Kecamatan</th>
                          <th>Foto 0%</th>
                          <th>Foto 50%</th>
                          <th>Foto 100%</th>
                          <th>Status Fisik</th>
                          <th>Perubahan Denah</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredRecipients.map(r => {
                          const recPhotos = photos.filter(p => p.recipientId === r.id);
                          const p0 = recPhotos.filter(p => p.progres === '0%').length;
                          const p50 = recPhotos.filter(p => p.progres === '50%').length;
                          const p100 = recPhotos.filter(p => p.progres === '100%').length;
                          const recDenah = denahMap.get(r.id || '') || [];

                          return (
                            <tr key={r.id || r.no}>
                              <td className="font-mono-numbers font-bold text-center">{r.no}</td>
                              <td className="font-mono-numbers font-bold">{r.no_unit}</td>
                              <td className="font-bold">{r.nama}</td>
                              <td>{r.desa}</td>
                              <td>{r.kecamatan}</td>
                              <td className="text-center font-mono-numbers">{p0 > 0 ? '✔' : '-'}</td>
                              <td className="text-center font-mono-numbers">{p50 > 0 ? '✔' : '-'}</td>
                              <td className="text-center font-mono-numbers">{p100 > 0 ? '✔' : '-'}</td>
                              <td className="font-bold">{r.status}</td>
                              <td>{recDenah.length > 0 ? `Ya (${recDenah[0].status})` : 'Standar'}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="grid grid-cols-3 gap-4 pt-8 text-center text-xs">
                    <div>
                      <p className="text-slate-500">Kontraktor Pelaksana</p>
                      <p className="font-bold text-slate-900">{settings.pelaksana}</p>
                      <div className="h-16"></div>
                      <p className="font-bold underline text-slate-900">{settings.direkturNama}</p>
                      <p className="text-[11px] text-slate-500">Direktur</p>
                    </div>

                    <div>
                      <p className="text-slate-500">Konsultan Pengawas</p>
                      <p className="font-bold text-slate-900">{settings.pengawasNama}</p>
                      <div className="h-16"></div>
                      <p className="font-bold underline text-slate-900">( ........................................ )</p>
                      <p className="text-[11px] text-slate-500">Site Engineer</p>
                    </div>

                    <div>
                      <p className="text-slate-500">Pejabat Pembuat Komitmen</p>
                      <p className="font-bold text-slate-900">BPBD Kab. Nagekeo</p>
                      <div className="h-16"></div>
                      <p className="font-bold underline text-slate-900">{settings.ppkNama}</p>
                      <p className="text-[11px] font-mono-numbers text-slate-500">NIP. {settings.ppkNip}</p>
                    </div>
                  </div>
                </article>
              ) : (
                /* LEMBAR INDIVIDUAL PER-UNIT WITH REAL WATERMARKED PHOTOS */
                (currentRecipient ? [currentRecipient] : []).map(r => {
                  const recPhotos = photos.filter(p => p.recipientId === r.id);

                  return (
                    <article key={r.id || r.no} className="doc p-8 sm:p-12 space-y-6">
                      <div className="kop">
                        <p className="text-xs font-bold tracking-widest text-slate-600 uppercase">
                          BADAN NASIONAL PENANGGULANGAN BENCANA (BNPB)
                        </p>
                        <p className="text-sm font-black tracking-widest text-slate-900 uppercase">
                          BPBD KABUPATEN NAGEKEO • PROVINSI NTT
                        </p>
                        <h3 className="mt-2 text-base font-black text-slate-900 uppercase">
                          LEMBAR VERIFIKASI FISIK & DOKUMENTASI GEOTAGGING HUNTARA
                        </h3>
                        <p className="text-xs font-mono-numbers text-slate-600">
                          ID UNIT: {r.no_unit} &nbsp;|&nbsp; NO URUT: #{String(r.no).padStart(2, '0')}
                        </p>
                      </div>

                      <table className="!min-w-0 w-full text-xs border border-slate-300">
                        <tbody>
                          <tr>
                            <td className="w-44 font-bold bg-slate-100 border p-2">NAMA PAKET</td>
                            <td className="border p-2">{settings.paket}</td>
                          </tr>
                          <tr>
                            <td className="font-bold bg-slate-100 border p-2">NAMA PENERIMA</td>
                            <td className="border p-2 font-black text-sm">{r.nama}</td>
                          </tr>
                          <tr>
                            <td className="font-bold bg-slate-100 border p-2">NIK</td>
                            <td className="border p-2 font-mono-numbers font-bold">{r.nik || '-'}</td>
                          </tr>
                          <tr>
                            <td className="font-bold bg-slate-100 border p-2">ALAMAT / WILAYAH</td>
                            <td className="border p-2">RT {r.no_rt} • Desa {r.desa}, Kec. {r.kecamatan}, Kab. Nagekeo</td>
                          </tr>
                          <tr>
                            <td className="font-bold bg-slate-100 border p-2">NOMOR UNIT INSITU</td>
                            <td className="border p-2 font-black text-orange-600">{r.no_unit}</td>
                          </tr>
                          <tr>
                            <td className="font-bold bg-slate-100 border p-2">VENDOR PELAKSANA</td>
                            <td className="border p-2 font-semibold">{r.vendor}</td>
                          </tr>
                          <tr>
                            <td className="font-bold bg-slate-100 border p-2">STATUS CAPAIAN FISIK</td>
                            <td className="border p-2 font-extrabold text-blue-900">{r.status}</td>
                          </tr>
                        </tbody>
                      </table>

                      {/* REAL WATERMARKED PHOTOS DISPLAY IN REPORT */}
                      {(['0%', '50%', '100%'] as const).map(stage => {
                        const stagePhotos = recPhotos.filter(p => p.progres === stage);
                        return (
                          <div key={stage} className="space-y-3 pt-3 border-t border-slate-200">
                            <h4 className="font-black text-xs text-slate-800 uppercase tracking-wider">
                              DOKUMENTASI FOTO TAHAP {stage} ({stage === '0%' ? 'TITIK NOL / PONDASI' : stage === '50%' ? 'STRUKTUR & ATAP' : 'FINISHING & SIAP HUNI'})
                            </h4>
                            <div className="grid sm:grid-cols-2 gap-4">
                              {stagePhotos.map(p => (
                                <div key={p.id} className="space-y-1">
                                  {p.imageDataUrl ? (
                                    <img
                                      src={p.imageDataUrl}
                                      alt={p.caption}
                                      className="w-full rounded border border-slate-300 shadow-sm"
                                    />
                                  ) : (
                                    <div className="rounded border border-slate-300 p-3 bg-slate-50 text-[11px] space-y-1">
                                      <p className="font-bold text-slate-800">{r.nama} — {r.no_unit} ({stage})</p>
                                      <p className="text-slate-600 font-mono-numbers">GPS: {p.lat}, {p.lng}</p>
                                      <p className="font-semibold text-slate-900">{p.caption}</p>
                                    </div>
                                  )}
                                  <p className="text-[10px] text-slate-500 font-mono-numbers">
                                    GPS: {p.lat}, {p.lng} • {new Date(p.takenAt).toLocaleString('id-ID')}
                                  </p>
                                </div>
                              ))}
                              {stagePhotos.length === 0 && (
                                <div className="rounded border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400 col-span-full">
                                  Belum ada arsip foto tahap {stage}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}

                      <div className="grid grid-cols-2 gap-8 pt-8 text-center text-xs">
                        <div>
                          <p>Mengetahui,</p>
                          <p className="font-bold text-slate-900">Konsultan Pengawas / BPBD</p>
                          <div className="h-16"></div>
                          <p className="font-bold underline text-slate-900">( .................................................... )</p>
                        </div>
                        <div>
                          <p>{r.desa}, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                          <p className="font-bold text-slate-900">Penerima Bantuan Huntara</p>
                          <div className="h-16"></div>
                          <p className="font-bold underline text-slate-900">{r.nama}</p>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 6: PENGATURAN PROYEK */}
        {currentTab === 'pengaturan' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="card p-6 space-y-5">
              <div>
                <h2 className="text-xl font-black text-slate-900">
                  Pengaturan Proyek & Kontrak Pelaksanaan
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Identitas resmi proyek yang otomatis dicantumkan di lembar Berita Acara, laporan BNPB, dan surat pernyataan.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-slate-700 block mb-1">Nama Paket Pekerjaan</label>
                  <input className="field" value={settings.paket} onChange={e => setSettings({ ...settings, paket: e.target.value })} />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-slate-700 block mb-1">Nomor SPK Kontrak</label>
                  <input className="field font-mono-numbers" value={settings.nomorKontrak} onChange={e => setSettings({ ...settings, nomorKontrak: e.target.value })} />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Kontraktor Pelaksana</label>
                  <input className="field" value={settings.pelaksana} onChange={e => setSettings({ ...settings, pelaksana: e.target.value })} />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Nama Direktur Kontraktor</label>
                  <input className="field" value={settings.direkturNama} onChange={e => setSettings({ ...settings, direkturNama: e.target.value })} />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Nama Pejabat PPK (BPBD)</label>
                  <input className="field" value={settings.ppkNama} onChange={e => setSettings({ ...settings, ppkNama: e.target.value })} />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">NIP Pejabat PPK</label>
                  <input className="field font-mono-numbers" value={settings.ppkNip} onChange={e => setSettings({ ...settings, ppkNip: e.target.value })} />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-slate-700 block mb-1">Konsultan Pengawas Teknis</label>
                  <input className="field" value={settings.pengawasNama} onChange={e => setSettings({ ...settings, pengawasNama: e.target.value })} />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-slate-700 block mb-1">Alamat Kantor Vendor Pelaksana</label>
                  <input className="field" value={settings.alamatVendor} onChange={e => setSettings({ ...settings, alamatVendor: e.target.value })} />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 flex justify-end">
                <button onClick={handleSaveSettings} className="btn btn-navy text-xs">
                  <Save size={14} /> Simpan Pengaturan Kontrak
                </button>
              </div>
            </div>

            <div className="card p-6 space-y-4">
              <h3 className="text-base font-extrabold text-slate-900">
                Pencadangan & Pemeliharaan Data Lokal
              </h3>
              <p className="text-xs text-slate-500">
                Data Anda tersimpan secara lokal di IndexedDB dan browser. Anda dapat mencadangkan seluruh data atau mereset ke 59 unit awal.
              </p>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  onClick={() => {
                    const backupData = {
                      settings,
                      recipients,
                      photos,
                      denahChanges,
                      exportedAt: new Date().toISOString()
                    };
                    const jsonStr = JSON.stringify(backupData, null, 2);
                    downloadBlob('Backup_Huntara_EMKA_UTAMA.json', jsonStr);
                    setSuccessMsg('Pencadangan data JSON berhasil diunduh.');
                  }}
                  className="btn btn-line text-xs"
                >
                  <Download size={14} /> Backup Database JSON
                </button>

                <button
                  onClick={handleResetTo59}
                  className="btn btn-ghost text-xs !text-amber-800"
                >
                  <RefreshCw size={14} /> Reset ke 59 Unit Standar
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-4 px-4 text-xs text-slate-500 text-center no-print">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-2">
          <span>
            © {settings.tahun} {settings.pelaksana} • Pekerjaan Pembangunan Huntara Type Single / In-Situ (59 Unit) Kab. Nagekeo
          </span>
          <span className="font-mono-numbers">
            Versi Kamera Cepat 3.0 • Terenkripsi Geotagging Lapangan
          </span>
        </div>
      </footer>
      </div>

      {/* MODAL: POST-CAPTURE CONFIRMATION & FULL PREVIEW */}
      {capturedPreviewPhoto && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 p-4 flex items-center justify-center">
          <div className="w-full max-w-2xl bg-white rounded-2xl overflow-hidden shadow-2xl space-y-4">
            <div className="bg-emerald-700 p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={22} className="text-emerald-200" />
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base leading-tight">
                    Foto Tahap {capturedPreviewPhoto.progres} Berhasil Disimpan & Dicap!
                  </h3>
                  <p className="text-xs text-emerald-100">
                    Otomatis masuk ke berkas: {capturedPreviewPhoto.recipientName} ({capturedPreviewPhoto.recipientUnit})
                  </p>
                </div>
              </div>
              <button onClick={() => setCapturedPreviewPhoto(null)} className="text-white hover:text-emerald-200">
                <X size={20} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {capturedPreviewPhoto.imageDataUrl && (
                <div className="rounded-xl overflow-hidden border border-slate-300 shadow-md">
                  <img
                    src={capturedPreviewPhoto.imageDataUrl}
                    alt="Captured with Watermark"
                    className="w-full object-contain max-h-[50vh] bg-slate-900"
                  />
                </div>
              )}

              <div className="rounded-lg bg-slate-50 p-3 border border-slate-200 text-xs space-y-1 font-mono-numbers">
                <p><strong>Penerima:</strong> {capturedPreviewPhoto.recipientName} ({capturedPreviewPhoto.recipientUnit})</p>
                <p><strong>GPS Terkunci:</strong> Lat {capturedPreviewPhoto.lat}, Lng {capturedPreviewPhoto.lng}</p>
                <p><strong>Waktu Pengambilan:</strong> {new Date(capturedPreviewPhoto.takenAt).toLocaleString('id-ID')}</p>
              </div>

              <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-slate-200">
                {capturedPreviewPhoto.imageDataUrl && (
                  <button
                    onClick={() => downloadBase64Image(capturedPreviewPhoto.imageDataUrl!, `Huntara_${capturedPreviewPhoto.recipientUnit}_${capturedPreviewPhoto.progres}.jpg`)}
                    className="btn btn-ghost text-xs"
                  >
                    <Download size={14} /> Unduh File Foto JPG
                  </button>
                )}

                <div className="flex gap-2 ml-auto">
                  <button
                    onClick={() => {
                      setCapturedPreviewPhoto(null);
                      handleFieldNavigateUnit('next');
                    }}
                    className="btn btn-navy text-xs"
                  >
                    Lanjut ke Penerima Berikutnya →
                  </button>
                  <button
                    onClick={() => setCapturedPreviewPhoto(null)}
                    className="btn btn-orange text-xs"
                  >
                    Selesai
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: LIGHTBOX / FULL PHOTO PREVIEW */}
      {lightboxPhoto && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/90 p-4 flex items-center justify-center">
          <div className="w-full max-w-4xl space-y-3">
            <div className="flex justify-between items-center text-white">
              <div>
                <h3 className="font-extrabold text-sm sm:text-base">
                  Foto Geotagging Tahap {lightboxPhoto.progres} — {lightboxPhoto.recipientName} ({lightboxPhoto.recipientUnit})
                </h3>
                <p className="text-xs text-slate-300 font-mono-numbers">
                  GPS: {lightboxPhoto.lat}, {lightboxPhoto.lng} • {new Date(lightboxPhoto.takenAt).toLocaleString('id-ID')}
                </p>
              </div>
              <button onClick={() => setLightboxPhoto(null)} className="rounded p-2 bg-white/20 hover:bg-white/30 text-white">
                <X size={20} />
              </button>
            </div>

            {lightboxPhoto.imageDataUrl && (
              <div className="rounded-xl overflow-hidden border border-slate-700 bg-black flex items-center justify-center">
                <img
                  src={lightboxPhoto.imageDataUrl}
                  alt={lightboxPhoto.caption}
                  className="w-full max-h-[75vh] object-contain"
                />
              </div>
            )}

            <div className="flex justify-between items-center pt-2">
              <button
                onClick={() => handleDeletePhoto(lightboxPhoto.id)}
                className="btn btn-ghost !bg-red-500/20 !text-red-300 hover:!bg-red-500/30 text-xs"
              >
                <Trash2 size={14} /> Hapus Foto Ini
              </button>

              {lightboxPhoto.imageDataUrl && (
                <button
                  onClick={() => downloadBase64Image(lightboxPhoto.imageDataUrl!, `Huntara_${lightboxPhoto.recipientUnit}_${lightboxPhoto.progres}.jpg`)}
                  className="btn btn-orange text-xs"
                >
                  <Download size={14} /> Unduh Foto Ber-Watermark (.JPG)
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: EDIT / TAMBAH PENERIMA */}
      {showRecipientModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleSaveRecipient} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-extrabold text-slate-900">
                {editingRecipient ? 'Edit Data Penerima Huntara' : 'Tambah Penerima Bantuan Baru'}
              </h3>
              <button type="button" onClick={() => setShowRecipientModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Nomor Urut</label>
                <input
                  type="number"
                  className="field font-mono-numbers"
                  value={recipientForm.no}
                  onChange={e => setRecipientForm({ ...recipientForm, no: parseInt(e.target.value, 10) || 0 })}
                  required
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Nomor Unit / Insitu</label>
                <input
                  className="field font-mono-numbers"
                  value={recipientForm.no_unit}
                  onChange={e => setRecipientForm({ ...recipientForm, no_unit: e.target.value })}
                  placeholder="INSITU NOMOR 01"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Nama Lengkap Penerima</label>
                <input
                  className="field font-bold"
                  value={recipientForm.nama}
                  onChange={e => setRecipientForm({ ...recipientForm, nama: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">NIK (16 Digit)</label>
                <input
                  className="field font-mono-numbers"
                  value={recipientForm.nik || ''}
                  onChange={e => setRecipientForm({ ...recipientForm, nik: e.target.value })}
                  placeholder="531601..."
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Nomor RT</label>
                <input
                  className="field"
                  value={recipientForm.no_rt}
                  onChange={e => setRecipientForm({ ...recipientForm, no_rt: e.target.value })}
                  placeholder="008"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Desa / Kelurahan</label>
                <input
                  className="field"
                  value={recipientForm.desa}
                  onChange={e => setRecipientForm({ ...recipientForm, desa: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Kecamatan</label>
                <select
                  className="field"
                  value={recipientForm.kecamatan}
                  onChange={e => setRecipientForm({ ...recipientForm, kecamatan: e.target.value })}
                >
                  <option value="Aesesa">Aesesa</option>
                  <option value="Wolowea">Wolowea</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Status Capaian Fisik</label>
                <select
                  className="field font-bold"
                  value={recipientForm.status}
                  onChange={e => setRecipientForm({ ...recipientForm, status: e.target.value })}
                >
                  {['Belum', '0%', '50%', '100%', 'Lengkap'].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Vendor Pelaksana</label>
                <input
                  className="field"
                  value={recipientForm.vendor}
                  onChange={e => setRecipientForm({ ...recipientForm, vendor: e.target.value })}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Catatan Khusus Lapangan</label>
                <input
                  className="field"
                  value={recipientForm.catatan || ''}
                  onChange={e => setRecipientForm({ ...recipientForm, catatan: e.target.value })}
                  placeholder="Misal: Perlu cek ulang galian pondasi..."
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setShowRecipientModal(false)} className="btn btn-ghost text-xs">
                Batal
              </button>
              <button type="submit" className="btn btn-navy text-xs">
                <Save size={14} /> Simpan Data Penerima
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: FORM PERUBAHAN DENAH */}
      {showDenahModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleSaveDenah} className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-extrabold text-slate-900">
                Surat Pernyataan Perubahan Denah Bangunan Huntara
              </h3>
              <button type="button" onClick={() => setShowDenahModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Nama Pemohon (Warga Penerima)</label>
                <input
                  className="field font-bold"
                  value={denahForm.nama}
                  onChange={e => setDenahForm({ ...denahForm, nama: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Tempat Lahir</label>
                <input
                  className="field"
                  value={denahForm.tempatLahir}
                  onChange={e => setDenahForm({ ...denahForm, tempatLahir: e.target.value })}
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Tanggal Lahir</label>
                <input
                  type="date"
                  className="field font-mono-numbers"
                  value={denahForm.tanggalLahir}
                  onChange={e => setDenahForm({ ...denahForm, tanggalLahir: e.target.value })}
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">NIK (16 Digit)</label>
                <input
                  className="field font-mono-numbers"
                  maxLength={16}
                  value={denahForm.nik}
                  onChange={e => setDenahForm({ ...denahForm, nik: e.target.value.replace(/\D/g, '') })}
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">No. Kontak / HP</label>
                <input
                  className="field font-mono-numbers"
                  value={denahForm.hp}
                  onChange={e => setDenahForm({ ...denahForm, hp: e.target.value })}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Alamat Warga</label>
                <input
                  className="field"
                  value={denahForm.alamat}
                  onChange={e => setDenahForm({ ...denahForm, alamat: e.target.value })}
                />
              </div>
            </div>

            <div className="text-xs space-y-1">
              <label className="font-bold text-slate-700 block">Alasan Permohonan Perubahan Denah</label>
              <textarea
                className="field min-h-[80px]"
                value={denahForm.alasan}
                onChange={e => setDenahForm({ ...denahForm, alasan: e.target.value })}
                placeholder="Jelaskan alasan teknis atau kebutuhan keluarga..."
                required
              />
            </div>

            <div className="text-xs space-y-2">
              <span className="font-bold text-slate-700 block">Jenis Penyesuaian Ruang:</span>
              <div className="grid sm:grid-cols-2 gap-2">
                {CHANGE_TYPES.map(ct => (
                  <label key={ct} className="flex items-center gap-2 cursor-pointer text-slate-700">
                    <input
                      type="checkbox"
                      className="rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                      checked={denahForm.jenis.includes(ct)}
                      onChange={() => {
                        const exists = denahForm.jenis.includes(ct);
                        const next = exists ? denahForm.jenis.filter(j => j !== ct) : [...denahForm.jenis, ct];
                        setDenahForm({ ...denahForm, jenis: next });
                      }}
                    />
                    <span>{ct}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Tanggal Surat</label>
                <input
                  type="date"
                  className="field font-mono-numbers"
                  value={denahForm.tanggalSurat}
                  onChange={e => setDenahForm({ ...denahForm, tanggalSurat: e.target.value })}
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Lokasi TTD</label>
                <input
                  className="field"
                  value={denahForm.lokasiTandaTangan}
                  onChange={e => setDenahForm({ ...denahForm, lokasiTandaTangan: e.target.value })}
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Status Pengajuan</label>
                <select
                  className="field font-bold"
                  value={denahForm.status}
                  onChange={e => setDenahForm({ ...denahForm, status: e.target.value as any })}
                >
                  <option value="Diajukan">Diajukan</option>
                  <option value="Disetujui">Disetujui</option>
                  <option value="Ditolak">Ditolak</option>
                  <option value="Sudah Dibangun Sesuai Perubahan">Sudah Dibangun Sesuai Perubahan</option>
                </select>
              </div>
            </div>

            <div className="text-xs space-y-1">
              <label className="font-bold text-slate-700 block">Catatan Persetujuan Tim Pengawas / PPK</label>
              <textarea
                className="field min-h-[60px]"
                value={denahForm.catatanAdmin}
                onChange={e => setDenahForm({ ...denahForm, catatanAdmin: e.target.value })}
                placeholder="Catatan verifikasi teknis konsultan pengawas..."
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={denahForm.sudahTandaTangan}
                onChange={e => setDenahForm({ ...denahForm, sudahTandaTangan: e.target.checked })}
              />
              Tandatangani surat pernyataan atas nama warga bersangkutan
            </label>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setShowDenahModal(false)} className="btn btn-ghost text-xs">
                Batal
              </button>
              <button type="submit" className="btn btn-orange text-xs">
                <Save size={14} /> Simpan Surat Pernyataan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: PRATINJAU SURAT RESMI KOP BNPB */}
      {activeLetter && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 p-4 flex items-center justify-center">
          <div className="w-full max-w-3xl space-y-3">
            <div className="flex justify-between items-center no-print">
              <button onClick={() => setActiveLetter(null)} className="btn btn-ghost bg-white text-xs">
                ← Tutup Berkas
              </button>
              <button onClick={() => window.print()} className="btn btn-navy text-xs">
                <Printer size={14} /> Cetak / Print Surat
              </button>
            </div>

            <article className="doc p-8 sm:p-12 space-y-6 bg-white shadow-2xl">
              <div className="kop">
                <p className="text-xs font-black tracking-widest text-[var(--navy)] uppercase">
                  BADAN NASIONAL PENANGGULANGAN BENCANA (BNPB)
                </p>
                <p className="text-xs font-bold text-slate-500 uppercase">
                  KABUPATEN NAGEKEO • PROVINSI NUSA TENGGARA TIMUR
                </p>
                <h3 className="mt-3 text-base font-black text-slate-900 uppercase">
                  SURAT PERNYATAAN PERUBAHAN DENAH BANGUNAN HUNTARA
                </h3>
              </div>

              <p className="text-xs text-slate-700">Yang bertanda tangan di bawah ini:</p>

              <table className="!min-w-0 w-full text-xs border-collapse">
                <tbody>
                  <tr><td className="w-44 font-bold p-1">Nama Lengkap</td><td>: {activeLetter.nama}</td></tr>
                  <tr><td className="font-bold p-1">Tempat/Tanggal Lahir</td><td>: {activeLetter.tempatLahir || '-'}, {activeLetter.tanggalLahir || '-'}</td></tr>
                  <tr><td className="font-bold p-1">NIK</td><td className="font-mono-numbers">: {activeLetter.nik || '-'}</td></tr>
                  <tr><td className="font-bold p-1">Alamat</td><td>: {activeLetter.alamat}</td></tr>
                  <tr><td className="font-bold p-1">Nomor Kontak / HP</td><td className="font-mono-numbers">: {activeLetter.hp || '-'}</td></tr>
                </tbody>
              </table>

              <p className="text-xs leading-relaxed text-slate-800 pt-2">
                Dengan ini menyatakan dengan sesungguhnya bahwa saya adalah warga penerima bantuan Hunian Sementara (Huntara) Type Single / In-Situ di Kabupaten Nagekeo. Sehubungan dengan kebutuhan spesifik keluarga dan penyesuaian kontur tanah tapak, bersama ini saya mengajukan permohonan penyesuaian denah tata ruang sebagai berikut:
              </p>

              <div className="space-y-1.5 text-xs pl-4 border-l-2 border-orange-500">
                <p><strong>Item Perubahan:</strong> {activeLetter.jenis.join(', ') || '-'}</p>
                <p><strong>Alasan Pengajuan:</strong> {activeLetter.alasan}</p>
                {activeLetter.catatanAdmin && (
                  <p className="text-amber-800"><strong>Catatan Teknis Pengawas:</strong> {activeLetter.catatanAdmin}</p>
                )}
              </div>

              <p className="text-xs leading-relaxed text-slate-800 pt-2">
                Demikian surat pernyataan ini saya buat dengan sadar dan tanpa paksaan dari pihak mana pun, untuk dapat dipergunakan sebagaimana mestinya dalam proses pelaksanaan pembangunan dan pencairan bantuan Huntara.
              </p>

              <div className="grid grid-cols-2 gap-8 pt-8 text-center text-xs">
                <div>
                  <p className="text-slate-500">Mengetahui,</p>
                  <p className="font-bold text-slate-900">Kepala Desa / RT Setempat</p>
                  <div className="h-16"></div>
                  <p className="font-bold underline text-slate-900">( .................................................... )</p>
                </div>
                <div>
                  <p className="text-slate-500">{activeLetter.lokasiTandaTangan || 'Nagekeo'}, {activeLetter.tanggalSurat}</p>
                  <p className="font-bold text-slate-900">Yang Menyatakan (Warga)</p>
                  <div className="h-16 flex items-end justify-center">
                    {activeLetter.sudahTandaTangan && (
                      <span className="text-xl italic font-serif font-black text-blue-900">{activeLetter.nama}</span>
                    )}
                  </div>
                  <p className="font-bold underline text-slate-900">{activeLetter.nama}</p>
                </div>
              </div>
            </article>
          </div>
        </div>
      )}
    </div>
  );
}
