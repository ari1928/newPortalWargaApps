import React, { useState, useEffect } from 'react';
import { Shield, BookOpen, Heart, Users, Map, Award, Plus, Pencil, Trash2, X, Camera } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User } from '../types';

interface AboutProps {
  rwTitle?: string;
  rwSubTitle?: string;
  currentUser?: User | null;
}

interface StructureMember {
  id: string;
  name: string;
  role: string;
  desc: string;
  image: string;
}

interface RTDivision {
  id: string;
  name: string;
  leader: string;
  kk: number;
  desc: string;
}

export default function About({ rwTitle = 'RW 07', rwSubTitle = 'Palmeriam', currentUser }: AboutProps) {
  const canEdit = !!currentUser;

  // 1. Structure Member State
  const [structure, setStructure] = useState<StructureMember[]>(() => {
    const saved = localStorage.getItem('rw_about_structure');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse about structure:', e);
      }
    }
    return [
      {
        id: 'struct-1',
        name: 'Bp. Bambang Hermawan',
        role: `Ketua ${rwTitle}`,
        desc: 'Memimpin koordinasi seluruh RT, perwakilan resmi tingkat desa, dan penentu kebijakan lingkungan.',
        image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=300'
      },
      {
        id: 'struct-2',
        name: 'Ibu Ratna Sari',
        role: 'Sekretaris RW',
        desc: 'Mengurus persuratan administrasi warga, pendataan kependudukan, pengarsipan berkas dan agenda rapat.',
        image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300'
      },
      {
        id: 'struct-3',
        name: 'Bp. Hendra Wijaya',
        role: 'Bendahara RW',
        desc: 'Mengelola kas iuran warga, penyusunan laporan keuangan bulanan, serta pengeluaran pembangunan.',
        image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=300'
      },
      {
        id: 'struct-4',
        name: 'Bp. Sukardi',
        role: 'Seksi Keamanan & Ketertiban',
        desc: 'Mengkoordinir jadwal pos ronda, satpam perumahan, penanganan ketertiban dan pencegahan tindak kriminal.',
        image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=300'
      },
      {
        id: 'struct-5',
        name: 'Ibu Wiwin Sianipar',
        role: 'Seksi PKK & Kesehatan (Posyandu)',
        desc: 'Membina pemberdayaan perempuan, koordinator program Posyandu Melati, imunisasi anak, dan gizi keluarga.',
        image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=300'
      },
      {
        id: 'struct-6',
        name: 'Bp. Aris Munandar',
        role: 'Seksi Kebersihan & Pembangunan',
        desc: 'Memantau saluran air warga, kebersihan truk sampah, pemeliharaan lampu jalan, portal dan perbaikan jalan.',
        image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300'
      }
    ];
  });

  // 2. RT State
  const [rts, setRts] = useState<RTDivision[]>(() => {
    const saved = localStorage.getItem('rw_about_rts');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse about rts:', e);
      }
    }
    return [
      { id: 'rt-1', name: 'RT 01', leader: 'Bp. Joko Priyono', kk: 112, desc: 'Meliputi area barat, didominasi komplek perumahan asri.' },
      { id: 'rt-2', name: 'RT 02', leader: 'Bp. Ahmad Fauzi', kk: 98, desc: 'Meliputi area tengah, sentra perdagangan kecil warga dan UMKM.' },
      { id: 'rt-3', name: 'RT 03', leader: 'Bp. Teddy Setiadi', kk: 125, desc: 'Meliputi area timur, lingkungan padat asri dekat perkebunan warga.' },
      { id: 'rt-4', name: 'RT 04', leader: 'Bp. M. Supriyadi', kk: 115, desc: 'Meliputi area selatan, dekat gerbang perbatasan luar dan pos ronda utama.' },
      { id: 'rt-5', name: 'RT 05', leader: 'Bp. Hendra Wijaya', kk: 104, desc: 'Meliputi area utara, lingkungan ramah anak dan taman komplek.' },
      { id: 'rt-6', name: 'RT 06', leader: 'Bp. Rudi Hermawan', kk: 110, desc: 'Meliputi area barat laut, dekat dengan fasilitas olahraga warga.' },
      { id: 'rt-7', name: 'RT 07', leader: 'Ibu Siti Aminah', kk: 95, desc: 'Meliputi area timur laut, aktif dengan kegiatan ketahanan pangan mandiri.' },
      { id: 'rt-8', name: 'RT 08', leader: 'Bp. Bambang Susilo', kk: 120, desc: 'Meliputi area sentral utara, lingkungan rukun aman.' },
      { id: 'rt-9', name: 'RT 09', leader: 'Bp. Agus Setiawan', kk: 105, desc: 'Meliputi area barat daya, dekat dengan mushola Al-Hidayah.' },
      { id: 'rt-10', name: 'RT 10', leader: 'Bp. Dedi Kurniawan', kk: 118, desc: 'Meliputi area tenggara, terkenal dengan bank sampah terpadu.' },
      { id: 'rt-11', name: 'RT 11', leader: 'Ibu Rina Suryani', kk: 99, desc: 'Meliputi area selatan timur, aktif dengan program daur ulang.' },
      { id: 'rt-12', name: 'RT 12', leader: 'Bp. Yusuf Ginanjar', kk: 113, desc: 'Meliputi area barat tengah, rukun tetangga dengan pos ronda aktif.' },
      { id: 'rt-13', name: 'RT 13', leader: 'Bp. Heri Prasetyo', kk: 108, desc: 'Meliputi area timur tengah, dekat dengan kebun hidroponik PKK.' },
      { id: 'rt-14', name: 'RT 14', leader: 'Bp. Ridwan Sani', kk: 122, desc: 'Meliputi area gerbang perbatasan barat, aman dan teratur.' }
    ];
  });

  // Persist to localStorage on update
  useEffect(() => {
    localStorage.setItem('rw_about_structure', JSON.stringify(structure));
  }, [structure]);

  useEffect(() => {
    localStorage.setItem('rw_about_rts', JSON.stringify(rts));
  }, [rts]);

  // Member Modal State
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [editingMember, setEditingMember] = useState<StructureMember | null>(null);
  const [memberName, setMemberName] = useState('');
  const [memberRole, setMemberRole] = useState('');
  const [memberDesc, setMemberDesc] = useState('');
  const [memberImage, setMemberImage] = useState('');

  // RT Modal State
  const [showRtModal, setShowRtModal] = useState(false);
  const [editingRt, setEditingRt] = useState<RTDivision | null>(null);
  const [rtName, setRtName] = useState('');
  const [rtLeader, setRtLeader] = useState('');
  const [rtKk, setRtKk] = useState(0);
  const [rtDesc, setRtDesc] = useState('');

  // Member image file upload
  const handleMemberImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setMemberImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit functions
  const handleMemberSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberName || !memberRole) return;

    const finalImage = memberImage || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=300';

    if (editingMember) {
      setStructure(prev => prev.map(m => m.id === editingMember.id ? {
        ...m,
        name: memberName,
        role: memberRole,
        desc: memberDesc,
        image: finalImage
      } : m));
    } else {
      const newMember: StructureMember = {
        id: `struct-${Date.now()}`,
        name: memberName,
        role: memberRole,
        desc: memberDesc,
        image: finalImage
      };
      setStructure(prev => [...prev, newMember]);
    }

    handleCloseMemberModal();
  };

  const handleCloseMemberModal = () => {
    setShowMemberModal(false);
    setEditingMember(null);
    setMemberName('');
    setMemberRole('');
    setMemberDesc('');
    setMemberImage('');
  };

  const handleDeleteMember = (id: string) => {
    setStructure(prev => prev.filter(m => m.id !== id));
  };

  const handleRtSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rtName || !rtLeader) return;

    if (editingRt) {
      setRts(prev => prev.map(r => r.id === editingRt.id ? {
        ...r,
        name: rtName,
        leader: rtLeader,
        kk: Number(rtKk),
        desc: rtDesc
      } : r));
    } else {
      const newRt: RTDivision = {
        id: `rt-${Date.now()}`,
        name: rtName,
        leader: rtLeader,
        kk: Number(rtKk),
        desc: rtDesc
      };
      setRts(prev => [...prev, newRt]);
    }

    handleCloseRtModal();
  };

  const handleCloseRtModal = () => {
    setShowRtModal(false);
    setEditingRt(null);
    setRtName('');
    setRtLeader('');
    setRtKk(0);
    setRtDesc('');
  };

  const handleDeleteRt = (id: string) => {
    setRts(prev => prev.filter(r => r.id !== id));
  };

  return (
    <div className="space-y-16 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto" id="about-view">
      
      {/* 1. Header Section */}
      <section className="text-center space-y-4 pt-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="inline-flex p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-full mb-2"
        >
          <Award className="w-8 h-8" />
        </motion.div>
        <h1 className="text-2xl sm:text-4xl font-display font-bold text-slate-800 dark:text-slate-100 tracking-tight animate-fade-in">
          Profil Pengurus {rwTitle}
        </h1>
        <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
          Mengenal lebih dekat visi, misi, jajaran kepengurusan aktif, serta pembagian wilayah administratif Rukun Tetangga (RT) di lingkungan {rwTitle} {rwSubTitle}.
        </p>
      </section>

      {/* 2. Vision and Mission */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <motion.div
          initial={{ opacity: 0, x: -15 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="bg-white dark:bg-slate-800 p-8 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col justify-between transition-colors duration-300"
        >
          <div>
            <div className="inline-flex p-2.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-lg mb-4">
              <BookOpen className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-3">Visi {rwTitle}</h2>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm">
              "Terwujudnya lingkungan {rwTitle} {rwSubTitle} yang Rukun, Aman, Sejahtera, Sehat, dan Berkelanjutan melalui sinergi komunikasi digital yang transparan dan semangat gotong royong warga."
            </p>
          </div>
          <div className="mt-6 border-t border-slate-100 dark:border-slate-700/50 pt-4 flex items-center text-xs text-slate-400 dark:text-slate-500 font-semibold">
            <Shield className="w-4 h-4 mr-1 text-indigo-500 dark:text-indigo-400" />
            Keamanan & Ketertiban Utama
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 15 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="bg-white dark:bg-slate-800 p-8 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col justify-between transition-colors duration-300"
        >
          <div>
            <div className="inline-flex p-2.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-lg mb-4">
              <Heart className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-3">Misi {rwTitle}</h2>
            <ul className="space-y-2 text-slate-600 dark:text-slate-300 text-sm list-disc pl-5">
              <li>Meningkatkan sistem keamanan lingkungan yang aktif dan terintegrasi.</li>
              <li>Menyelenggarakan tata kelola keuangan kas RW yang transparan dan akuntabel.</li>
              <li>Mendorong partisipasi aktif warga dalam kegiatan kebersihan gotong royong dan kesehatan sosial.</li>
              <li>Memanfaatkan teknologi digital untuk kemudahan layanan administrasi dan respon pengaduan cepat.</li>
            </ul>
          </div>
          <div className="mt-6 border-t border-slate-100 dark:border-slate-700/50 pt-4 flex items-center text-xs text-slate-400 dark:text-slate-500 font-semibold">
            <Users className="w-4 h-4 mr-1 text-emerald-500 dark:text-emerald-400" />
            Sinergi Kekeluargaan Warga
          </div>
        </motion.div>
      </section>

      {/* 3. Structure Organization */}
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100">Struktur Kepengurusan</h2>
            <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm">Dedikasi para pengurus {rwTitle} dalam melayani kebutuhan administratif dan keamanan warga.</p>
          </div>
          {canEdit && (
            <button
              onClick={() => setShowMemberModal(true)}
              className="self-start sm:self-center inline-flex items-center px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-md transition-all cursor-pointer"
              id="btn-add-member"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Tambah Pengurus RW
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="about-structure-grid">
          {structure.map((member, idx) => (
            <motion.div
              key={member.id || idx}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              whileHover={{ scale: 1.03, y: -3 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden group relative"
            >
              <div className="aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-900 relative">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-2 left-2 bg-indigo-600 dark:bg-indigo-500 text-white font-bold text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
                  Pengurus RW
                </div>

                {/* Edit & Delete overlay triggers */}
                {canEdit && (
                  <div className="absolute top-2 right-2 flex items-center space-x-1.5 z-10">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingMember(member);
                        setMemberName(member.name);
                        setMemberRole(member.role);
                        setMemberDesc(member.desc);
                        setMemberImage(member.image);
                        setShowMemberModal(true);
                      }}
                      className="bg-white/90 dark:bg-slate-900/90 hover:bg-indigo-600 dark:hover:bg-indigo-500 text-slate-500 dark:text-slate-400 hover:text-white dark:hover:text-white p-2 rounded-full shadow-sm transition-all cursor-pointer"
                      title="Edit Pengurus"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteMember(member.id);
                      }}
                      className="bg-white/90 dark:bg-slate-900/90 hover:bg-rose-600 dark:hover:bg-rose-600 text-slate-500 dark:text-slate-400 hover:text-white dark:hover:text-white p-2 rounded-full shadow-sm transition-all cursor-pointer"
                      title="Hapus Pengurus"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
              <div className="p-5 space-y-2">
                <div>
                  <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base">{member.name}</h3>
                  <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{member.role}</p>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{member.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 4. RT Administrative Divisions */}
      <section className="bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800 rounded-3xl p-8 sm:p-10 space-y-8 transition-colors duration-300">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 flex items-center">
              <Map className="w-6 h-6 mr-2 text-indigo-600 dark:text-indigo-400" />
              Pembagian Wilayah RT
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm">Rincian Ketua Rukun Tetangga (RT) yang bernaung di bawah wilayah koordinasi {rwTitle}.</p>
          </div>
          <div className="flex items-center space-x-3 self-start md:self-center">
            <span className="text-xs font-semibold bg-indigo-100 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 px-3 py-1 rounded-full border border-indigo-200/20 whitespace-nowrap">
              Total {rts.length} RT Pendukung
            </span>
            {canEdit && (
              <button
                onClick={() => setShowRtModal(true)}
                className="inline-flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-md transition-all cursor-pointer whitespace-nowrap"
                id="btn-add-rt"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                Tambah RT
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6" id="about-rts-grid">
          {rts.map((rt, idx) => (
            <motion.div
              key={rt.id || idx}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.4, delay: idx * 0.03 }}
              className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col justify-between transition-colors duration-300 relative group"
            >
              <div className="space-y-2">
                <div className="flex justify-between items-start gap-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg font-extrabold text-slate-800 dark:text-slate-100">{rt.name}</span>
                    
                    {/* Inline edit and delete buttons for RT */}
                    {canEdit && (
                      <div className="flex items-center space-x-0.5 opacity-60 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingRt(rt);
                            setRtName(rt.name);
                            setRtLeader(rt.leader);
                            setRtKk(rt.kk);
                            setRtDesc(rt.desc);
                            setShowRtModal(true);
                          }}
                          className="text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 p-1 rounded transition-colors cursor-pointer"
                          title="Edit RT"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteRt(rt.id);
                          }}
                          className="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors cursor-pointer"
                          title="Hapus RT"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full shrink-0">
                    {rt.kk} Kepala Keluarga
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{rt.desc}</p>
              </div>
              
              <div className="mt-4 pt-3 border-t border-slate-50 dark:border-slate-700/50 flex items-center justify-between text-xs">
                <span className="text-slate-400 dark:text-slate-500 font-medium">Ketua RT:</span>
                <strong className="text-slate-700 dark:text-slate-300 font-bold">{rt.leader}</strong>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 5. Structure Member Modal */}
      <AnimatePresence>
        {showMemberModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseMemberModal}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-800 rounded-2xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative z-10 border border-slate-100 dark:border-slate-700 max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={handleCloseMemberModal}
                className="absolute top-4 right-4 p-1 rounded-full text-slate-400 hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 mb-2 flex items-center">
                <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mr-1.5" />
                {editingMember ? 'Edit Data Pengurus RW' : 'Tambah Pengurus RW Baru'}
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mb-6">Lengkapi informasi pengurus untuk ditampilkan pada profil jajaran struktural RW.</p>

              <form onSubmit={handleMemberSubmit} className="space-y-4" id="member-form">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    value={memberName}
                    onChange={(e) => setMemberName(e.target.value)}
                    placeholder="Contoh: Bp. H. Ahmad Fauzi"
                    className="w-full text-sm px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Jabatan / Peran</label>
                  <input
                    type="text"
                    required
                    value={memberRole}
                    onChange={(e) => setMemberRole(e.target.value)}
                    placeholder="Contoh: Bendahara RW / Seksi Humas"
                    className="w-full text-sm px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Deskripsi Tugas & Tanggung Jawab</label>
                  <textarea
                    rows={2}
                    value={memberDesc}
                    onChange={(e) => setMemberDesc(e.target.value)}
                    placeholder="Tulis singkat perihal lingkup kerja atau tugas pengurus ini..."
                    className="w-full text-sm px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Foto Profil</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleMemberImageUpload}
                    className="w-full text-xs text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 dark:file:bg-indigo-950/40 file:text-indigo-700 dark:file:text-indigo-300 hover:file:bg-indigo-100"
                  />
                </div>

                {memberImage && (
                  <div className="aspect-video w-32 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 relative">
                    <img src={memberImage} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setMemberImage('')}
                      className="absolute top-1 right-1 bg-rose-600 text-white p-1 rounded-full hover:bg-rose-700"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}

                <div className="flex space-x-2 pt-2 justify-end">
                  <button
                    type="button"
                    onClick={handleCloseMemberModal}
                    className="px-4 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-200 font-semibold text-xs rounded-xl transition-all"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-md transition-all"
                  >
                    {editingMember ? 'Simpan Perubahan' : 'Tambah Pengurus'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 6. RT Division Modal */}
      <AnimatePresence>
        {showRtModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseRtModal}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-800 rounded-2xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative z-10 border border-slate-100 dark:border-slate-700 max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={handleCloseRtModal}
                className="absolute top-4 right-4 p-1 rounded-full text-slate-400 hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-xl font-black text-slate-800 dark:text-slate-100 mb-2 flex items-center">
                <Map className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mr-1.5" />
                {editingRt ? 'Edit Data Wilayah RT' : 'Tambah RT Baru'}
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mb-6">Masukkan data informasi kepengurusan RT dan detail cakupan wilayah administratifnya.</p>

              <form onSubmit={handleRtSubmit} className="space-y-4" id="rt-form">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Nama RT</label>
                    <input
                      type="text"
                      required
                      value={rtName}
                      onChange={(e) => setRtName(e.target.value)}
                      placeholder="Contoh: RT 15"
                      className="w-full text-sm px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Jumlah Kepala Keluarga</label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={rtKk}
                      onChange={(e) => setRtKk(Number(e.target.value))}
                      placeholder="Contoh: 110"
                      className="w-full text-sm px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Nama Ketua RT</label>
                  <input
                    type="text"
                    required
                    value={rtLeader}
                    onChange={(e) => setRtLeader(e.target.value)}
                    placeholder="Contoh: Bp. Joko Priyono"
                    className="w-full text-sm px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Cakupan Wilayah / Keterangan</label>
                  <textarea
                    rows={2}
                    value={rtDesc}
                    onChange={(e) => setRtDesc(e.target.value)}
                    placeholder="Contoh: Meliputi area barat laut, dekat dengan taman bermain warga komplek."
                    className="w-full text-sm px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div className="flex space-x-2 pt-2 justify-end">
                  <button
                    type="button"
                    onClick={handleCloseRtModal}
                    className="px-4 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-200 font-semibold text-xs rounded-xl transition-all"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-md transition-all"
                  >
                    {editingRt ? 'Simpan Perubahan' : 'Tambah RT'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
