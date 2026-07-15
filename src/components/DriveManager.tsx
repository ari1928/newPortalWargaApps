import React, { useState, useEffect } from 'react';
import { DriveFile } from '../types';
import { 
  Folder, 
  FolderPlus, 
  File, 
  FileText, 
  Trash2, 
  Download, 
  Upload, 
  Plus, 
  Search, 
  Grid, 
  List, 
  ExternalLink, 
  Copy, 
  Check, 
  RefreshCw, 
  HardDrive, 
  AlertTriangle, 
  ChevronRight, 
  X, 
  AlertCircle,
  FileSpreadsheet,
  Image as ImageIcon,
  FileCode,
  FileVideo,
  FileAudio
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ensureWargaFolderExists, 
  listDriveFiles, 
  uploadFileToDrive, 
  createDriveFolder, 
  deleteDriveFile 
} from '../lib/google-drive';
import { savePublicFilesList } from '../lib/firestore-service';

interface DriveManagerProps {
  isSheetsConnected: boolean;
  googleUserEmail: string;
  googleUserName: string;
  handleConnectSheets: () => Promise<void>;
  handleDisconnectSheets: () => Promise<void>;
  sheetsActionLoading: boolean;
  rwTitle?: string;
}

export default function DriveManager({
  isSheetsConnected,
  googleUserEmail,
  googleUserName,
  handleConnectSheets,
  handleDisconnectSheets,
  sheetsActionLoading,
  rwTitle = 'RW 07',
}: DriveManagerProps) {
  // Drive States
  const [folderId, setFolderId] = useState<string>(() => localStorage.getItem('rw_google_drive_folder_id') || '');
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // UI states
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showCreateFolder, setShowCreateFolder] = useState<boolean>(false);
  const [newFolderName, setNewFolderName] = useState<string>('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<DriveFile | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  // Path navigation tracking (e.g. subfolders)
  const [path, setPath] = useState<Array<{ id: string; name: string }>>([]);

  const activeFolderId = path.length > 0 ? path[path.length - 1].id : folderId;

  const token = sessionStorage.getItem('google_sheets_access_token');

  // Load files when token, folder ID or current active folder changes
  useEffect(() => {
    if (isSheetsConnected && token && folderId) {
      loadFiles(activeFolderId);
    } else {
      setFiles([]);
    }
  }, [isSheetsConnected, token, folderId, activeFolderId]);

  const loadFiles = async (id: string) => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const driveFiles = await listDriveFiles(token, id);
      setFiles(driveFiles);
      // Auto-replicate public files catalog in Firestore for citizens/warga to view instantly
      await savePublicFilesList(driveFiles);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Gagal memuat berkas dari Google Drive.');
    } finally {
      setLoading(false);
    }
  };

  const handleSetupWargaFolder = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const mainFolderId = await ensureWargaFolderExists(token, rwTitle);
      setFolderId(mainFolderId);
      localStorage.setItem('rw_google_drive_folder_id', mainFolderId);
      setPath([]); // Reset path to root
      setSuccessMessage('Berhasil mendirikan dan menyambungkan folder publik warga di Google Drive!');
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Gagal mendirikan folder Google Drive.');
    } finally {
      setLoading(false);
    }
  };

  const handleLinkExistingFolder = (id: string) => {
    const cleanId = id.trim();
    if (!cleanId) return;
    setFolderId(cleanId);
    localStorage.setItem('rw_google_drive_folder_id', cleanId);
    setPath([]); // Reset path to root
    setSuccessMessage('Folder Google Drive berhasil dihubungkan!');
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handleCreateNewFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !newFolderName.trim()) return;
    setLoading(true);
    setError(null);
    try {
      await createDriveFolder(token, newFolderName.trim(), activeFolderId);
      setNewFolderName('');
      setShowCreateFolder(false);
      setSuccessMessage('Folder baru berhasil dibuat!');
      setTimeout(() => setSuccessMessage(null), 3000);
      await loadFiles(activeFolderId);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Gagal membuat folder baru.');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    await performUpload(file);
  };

  const performUpload = async (file: File) => {
    if (!token) return;
    setIsUploading(true);
    setError(null);
    try {
      await uploadFileToDrive(token, file, activeFolderId);
      setSuccessMessage(`Berkas "${file.name}" berhasil diunggah!`);
      setTimeout(() => setSuccessMessage(null), 4000);
      await loadFiles(activeFolderId);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Gagal mengunggah berkas.');
    } finally {
      setIsUploading(false);
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && token) {
      await performUpload(file);
    }
  };

  const handleDeleteConfirmed = async () => {
    if (!showDeleteConfirm || !token) return;
    setLoading(true);
    setError(null);
    try {
      await deleteDriveFile(token, showDeleteConfirm.id);
      setSuccessMessage(`"${showDeleteConfirm.name}" berhasil dihapus.`);
      setTimeout(() => setSuccessMessage(null), 3000);
      setShowDeleteConfirm(null);
      await loadFiles(activeFolderId);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Gagal menghapus berkas.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = (file: DriveFile) => {
    const link = file.webViewLink;
    if (!link) return;
    navigator.clipboard.writeText(link);
    setCopiedId(file.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const navigateToFolder = (folder: DriveFile) => {
    setPath(prev => [...prev, { id: folder.id, name: folder.name }]);
  };

  const navigateToBreadcrumb = (idx: number) => {
    if (idx === -1) {
      setPath([]);
    } else {
      setPath(prev => prev.slice(0, idx + 1));
    }
  };

  // Icon selector based on file mimeType
  const getFileIcon = (mimeType: string) => {
    if (mimeType === 'application/vnd.google-apps.folder') {
      return <Folder className="w-8 h-8 text-amber-500 fill-amber-100 dark:fill-amber-950/20" />;
    }
    if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) {
      return <FileSpreadsheet className="w-8 h-8 text-emerald-600" />;
    }
    if (mimeType.includes('image')) {
      return <ImageIcon className="w-8 h-8 text-sky-500" />;
    }
    if (mimeType.includes('video')) {
      return <FileVideo className="w-8 h-8 text-indigo-500" />;
    }
    if (mimeType.includes('audio')) {
      return <FileAudio className="w-8 h-8 text-rose-500" />;
    }
    if (mimeType.includes('pdf') || mimeType.includes('word') || mimeType.includes('document')) {
      return <FileText className="w-8 h-8 text-blue-500" />;
    }
    return <File className="w-8 h-8 text-slate-500" />;
  };

  // Search filter
  const filteredFiles = files.filter(f => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // File size formatter
  const formatSize = (bytesStr?: string) => {
    if (!bytesStr) return '-';
    const bytes = parseInt(bytesStr, 10);
    if (isNaN(bytes)) return '-';
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6 text-left" id="google-drive-manager">
      <div>
        <h2 className="text-lg font-black text-slate-800 dark:text-slate-100 flex items-center">
          <HardDrive className="w-5 h-5 mr-2 text-indigo-600 dark:text-indigo-400 animate-pulse" />
          Pusat Dokumentasi & Berkas Google Drive
        </h2>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
          Kelola formulir, surat edaran, peraturan, galeri foto, atau panduan RW di Google Drive secara terpusat untuk diunduh langsung oleh warga.
        </p>
      </div>

      {/* Success/Error Banners */}
      <AnimatePresence>
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 rounded-2xl border border-emerald-100 dark:border-emerald-900/40 text-xs flex items-center shadow-xs"
          >
            <Check className="w-4.5 h-4.5 mr-2 text-emerald-500 shrink-0" />
            <span>{successMessage}</span>
          </motion.div>
        )}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 rounded-2xl border border-rose-100 dark:border-rose-900/40 text-xs flex items-start gap-2.5 shadow-xs"
          >
            <AlertCircle className="w-4.5 h-4.5 text-rose-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Error Terjadi</p>
              <p className="mt-0.5 leading-relaxed">{error}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!isSheetsConnected ? (
        /* Google Auth Connect CTA Card */
        <div className="p-8 bg-slate-50 dark:bg-slate-900/40 border border-slate-150 dark:border-slate-800 rounded-3xl text-center space-y-4 max-w-xl mx-auto py-12 shadow-sm">
          <HardDrive className="w-16 h-16 text-indigo-200 dark:text-slate-800 mx-auto" />
          <h3 className="text-base font-black text-slate-800 dark:text-slate-200">Hubungkan Google Drive</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm mx-auto">
            Masuk dengan Google untuk memicu otorisasi aman. Ini akan memberikan kemampuan membuat folder warga, mengunggah dokumen penting, dan mengizinkan warga mengakses berkas secara langsung.
          </p>
          <button
            onClick={handleConnectSheets}
            disabled={sheetsActionLoading}
            className="gsi-material-button flex items-center justify-center mx-auto py-3 px-6 bg-white hover:bg-slate-50 dark:bg-slate-850 dark:hover:bg-slate-750 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-2xl shadow-sm transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
          >
            <div className="gsi-material-button-content-wrapper flex items-center justify-center space-x-2.5">
              <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5 shrink-0">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
              </svg>
              <span>{sheetsActionLoading ? 'Menyambungkan...' : 'Sambungkan dengan Akun Google'}</span>
            </div>
          </button>
        </div>
      ) : (
        /* Authenticated View */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Setup / Configuration Panel (4 columns) */}
          <div className="lg:col-span-4 space-y-4">
            
            <div className="p-5 bg-slate-50 dark:bg-slate-900/40 border border-slate-150 dark:border-slate-850 rounded-2xl space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <Check className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-black text-slate-800 dark:text-slate-100">{googleUserName || 'Google Terhubung'}</p>
                  <p className="text-[10px] text-slate-400 font-bold truncate max-w-[200px]">{googleUserEmail}</p>
                </div>
              </div>

              <div className="h-px bg-slate-200 dark:bg-slate-800" />

              <div className="space-y-3">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Langkah Setup Google Drive:</h4>
                
                {/* Auto Create main folder */}
                <div className="p-3 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-xl space-y-2">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">A. Setup Folder Publik RW</p>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    Mendirikan folder utama <strong>"Portal Warga {rwTitle} - Berkas Publik"</strong> di Google Drive Anda secara otomatis.
                  </p>
                  <button
                    onClick={handleSetupWargaFolder}
                    disabled={loading}
                    className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-400 text-white text-[10px] font-bold rounded-lg transition-all flex items-center justify-center shadow-xs"
                  >
                    {loading ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1" />
                    ) : (
                      <HardDrive className="w-3.5 h-3.5 mr-1" />
                    )}
                    Mendirikan Folder Otomatis
                  </button>
                </div>

                {/* Manual link folder ID */}
                <div className="p-3 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-xl space-y-2">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">B. Atau Hubungkan ID Folder Lama</p>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    Punya folder berkas yang sudah ada? Masukkan ID unik Google Drive foldernya di sini.
                  </p>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      id="folder-id-input"
                      placeholder="Masukkan ID Folder..."
                      defaultValue={folderId}
                      className="flex-1 text-[10px] px-2 py-1.5 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500/30"
                    />
                    <button
                      onClick={() => {
                        const val = (document.getElementById('folder-id-input') as HTMLInputElement)?.value;
                        if (val) handleLinkExistingFolder(val);
                      }}
                      className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-[9px] font-bold rounded-md transition-all shrink-0"
                    >
                      Hubungkan
                    </button>
                  </div>
                </div>

              </div>

              {folderId && (
                <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 rounded-xl border border-indigo-100 dark:border-indigo-900/40 text-[10px] space-y-1">
                  <p className="font-extrabold text-indigo-900 dark:text-indigo-400 uppercase tracking-wider text-[8px]">ID Folder Terhubung:</p>
                  <p className="font-mono text-indigo-700 dark:text-indigo-300 select-all truncate">{folderId}</p>
                </div>
              )}

              <button
                onClick={handleDisconnectSheets}
                className="w-full py-1.5 text-center text-[10px] font-semibold text-rose-600 hover:text-rose-500 bg-rose-50 dark:bg-rose-950/10 border border-rose-100 dark:border-rose-950 rounded-xl transition-all"
              >
                Putuskan Akun Google
              </button>
            </div>

          </div>

          {/* Drive File Explorer Area (8 columns) */}
          <div className="lg:col-span-8 space-y-4">
            
            {!folderId ? (
              /* No Folder Linked Empty State */
              <div className="p-12 bg-slate-50 dark:bg-slate-900/20 rounded-3xl border border-slate-150 dark:border-slate-800 text-center space-y-3 py-20 shadow-xs">
                <HardDrive className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto animate-pulse" />
                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">Folder Belum Terhubung</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                  Harap mendirikan folder publik otomatis warga atau menghubungkan ID folder lama di sebelah kiri terlebih dahulu untuk mengaktifkan sinkronisasi berkas.
                </p>
                <button
                  onClick={handleSetupWargaFolder}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold rounded-xl transition-all shadow-md dark:shadow-none"
                >
                  Mendirikan Folder Sekarang
                </button>
              </div>
            ) : (
              /* File Explorer Frame */
              <div 
                className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm"
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                {/* Drag Over Overlay */}
                <AnimatePresence>
                  {isDragOver && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 bg-indigo-600/10 dark:bg-indigo-600/20 backdrop-blur-xs border-2 border-dashed border-indigo-500 rounded-3xl z-40 flex flex-col items-center justify-center text-indigo-600 dark:text-indigo-400 space-y-2"
                    >
                      <Upload className="w-12 h-12 animate-bounce" />
                      <p className="text-sm font-black">Lepaskan Berkas untuk Mengunggah</p>
                      <p className="text-xs text-indigo-500/70">Unggah berkas langsung ke Google Drive</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Toolbar (Search, Buttons, Toggles) */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 dark:bg-slate-950 p-3 rounded-2xl border border-slate-100 dark:border-slate-850">
                  {/* Search */}
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Cari berkas publik..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full text-xs pl-9 pr-4 py-2 border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500/20"
                    />
                  </div>

                  {/* Actions buttons */}
                  <div className="flex items-center gap-2">
                    {/* Create Folder */}
                    <button
                      onClick={() => setShowCreateFolder(!showCreateFolder)}
                      className="p-2 bg-white dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-750 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-xl transition-all"
                      title="Buat Folder Baru"
                    >
                      <FolderPlus className="w-4 h-4" />
                    </button>

                    {/* Upload */}
                    <label className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl cursor-pointer transition-all flex items-center justify-center shrink-0">
                      <Upload className="w-4 h-4" />
                      <input
                        type="file"
                        onChange={handleUploadFile}
                        className="hidden"
                      />
                    </label>

                    {/* View mode toggle */}
                    <div className="flex bg-white dark:bg-slate-850 border border-slate-250/20 rounded-xl p-0.5 shrink-0">
                      <button
                        onClick={() => setViewMode('grid')}
                        className={`p-1.5 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-white' : 'text-slate-400'}`}
                      >
                        <Grid className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setViewMode('list')}
                        className={`p-1.5 rounded-lg transition-all ${viewMode === 'list' ? 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-white' : 'text-slate-400'}`}
                      >
                        <List className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Path / Breadcrumbs */}
                <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-400 dark:text-slate-500 overflow-x-auto pb-1">
                  <button 
                    onClick={() => navigateToBreadcrumb(-1)}
                    className="hover:text-indigo-600 dark:hover:text-indigo-400 whitespace-nowrap shrink-0 flex items-center"
                  >
                    <HardDrive className="w-3.5 h-3.5 mr-1" />
                    Root
                  </button>
                  {path.map((item, idx) => (
                    <React.Fragment key={item.id}>
                      <ChevronRight className="w-3 h-3 shrink-0" />
                      <button
                        onClick={() => navigateToBreadcrumb(idx)}
                        className={`hover:text-indigo-600 dark:hover:text-indigo-400 whitespace-nowrap shrink-0 ${idx === path.length - 1 ? 'text-slate-800 dark:text-slate-200' : ''}`}
                      >
                        {item.name}
                      </button>
                    </React.Fragment>
                  ))}
                </div>

                {/* Inline Folder Creator Form */}
                <AnimatePresence>
                  {showCreateFolder && (
                    <motion.form
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      onSubmit={handleCreateNewFolder}
                      className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-150 dark:border-slate-800 flex items-center gap-3 text-left"
                    >
                      <div className="flex-1 space-y-1">
                        <label className="block text-[10px] font-extrabold text-slate-400 uppercase">Nama Folder Baru:</label>
                        <input
                          type="text"
                          required
                          value={newFolderName}
                          onChange={(e) => setNewFolderName(e.target.value)}
                          placeholder="Misal: Surat Keterangan, Laporan Keuangan..."
                          className="w-full text-xs px-3 py-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500/20"
                        />
                      </div>
                      <div className="flex gap-2 self-end">
                        <button
                          type="submit"
                          disabled={loading}
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition-all"
                        >
                          {loading ? 'Membuat...' : 'Buat'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setNewFolderName('');
                            setShowCreateFolder(false);
                          }}
                          className="px-3 py-1.5 bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-350 hover:bg-slate-300 text-xs font-bold rounded-lg transition-all"
                        >
                          Batal
                        </button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>

                {/* Upload Status */}
                {isUploading && (
                  <div className="p-4 bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-100/50 dark:border-indigo-900/30 rounded-2xl flex items-center justify-between text-xs text-indigo-700 dark:text-indigo-400">
                    <div className="flex items-center space-x-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-indigo-500" />
                      <span>Sedang mengunggah berkas ke Google Drive...</span>
                    </div>
                  </div>
                )}

                {/* List / Grid Display */}
                {loading ? (
                  <div className="flex flex-col items-center justify-center p-12 text-center text-slate-400">
                    <RefreshCw className="w-8 h-8 animate-spin text-indigo-500 mb-2" />
                    <p className="text-xs">Memperbarui berkas dari Google Drive...</p>
                  </div>
                ) : filteredFiles.length === 0 ? (
                  <div className="text-center py-16 bg-slate-50/50 dark:bg-slate-900/20 rounded-2xl border border-dashed border-slate-150 dark:border-slate-800 space-y-2">
                    <Folder className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Belum ada berkas atau subfolder.</p>
                    <p className="text-[10px] text-slate-400 max-w-xs mx-auto leading-relaxed">
                      Mulailah dengan menyeret berkas ke area ini atau klik ikon unggah di toolbar untuk membagikan dokumen penting dengan warga.
                    </p>
                  </div>
                ) : viewMode === 'grid' ? (
                  /* Grid View Layout */
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4" id="drive-grid-view">
                    {filteredFiles.map((file) => {
                      const isFolder = file.mimeType === 'application/vnd.google-apps.folder';
                      return (
                        <div
                          key={file.id}
                          className="bg-slate-50 hover:bg-indigo-50/40 dark:bg-slate-950 dark:hover:bg-indigo-950/20 border border-slate-100/80 hover:border-indigo-100 dark:border-slate-850 p-4 rounded-2xl transition-all duration-200 group flex flex-col justify-between text-left h-[130px] relative"
                        >
                          <div className="flex justify-between items-start">
                            <div 
                              className={`p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/50 dark:border-slate-800 ${isFolder ? 'cursor-pointer' : ''}`}
                              onClick={() => isFolder ? navigateToFolder(file) : null}
                            >
                              {getFileIcon(file.mimeType)}
                            </div>

                            {/* Options on hover */}
                            <div className="flex gap-1">
                              {file.webViewLink && (
                                <button
                                  onClick={() => handleCopyLink(file)}
                                  className="p-1 bg-white dark:bg-slate-850 border border-slate-250/20 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all opacity-0 group-hover:opacity-100"
                                  title="Salin tautan unduh"
                                >
                                  {copiedId === file.id ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                                </button>
                              )}
                              <button
                                onClick={() => setShowDeleteConfirm(file)}
                                className="p-1 bg-white dark:bg-slate-850 border border-slate-250/20 rounded-lg text-slate-400 hover:text-rose-600 transition-all opacity-0 group-hover:opacity-100"
                                title="Hapus berkas"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>

                          <div className="mt-2 min-w-0">
                            <h5 
                              className={`text-xs font-bold text-slate-800 dark:text-slate-100 truncate ${isFolder ? 'cursor-pointer hover:underline hover:text-indigo-600 dark:hover:text-indigo-400' : ''}`}
                              onClick={() => isFolder ? navigateToFolder(file) : null}
                              title={file.name}
                            >
                              {file.name}
                            </h5>
                            <p className="text-[9px] text-slate-400 dark:text-slate-500 font-semibold mt-0.5">
                              {isFolder ? 'Folder' : formatSize(file.size)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  /* List View Layout */
                  <div className="space-y-2 border border-slate-100 dark:border-slate-850 rounded-2xl overflow-hidden" id="drive-list-view">
                    <table className="w-full text-xs text-left text-slate-500">
                      <thead className="bg-slate-50 dark:bg-slate-950 text-[10px] text-slate-400 font-bold uppercase tracking-wider border-b border-slate-150 dark:border-slate-850">
                        <tr>
                          <th scope="col" className="px-4 py-3">Nama</th>
                          <th scope="col" className="px-4 py-3 hidden sm:table-cell">Ukuran</th>
                          <th scope="col" className="px-4 py-3 hidden sm:table-cell">Tipe</th>
                          <th scope="col" className="px-4 py-3 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-850 bg-white dark:bg-slate-900">
                        {filteredFiles.map((file) => {
                          const isFolder = file.mimeType === 'application/vnd.google-apps.folder';
                          return (
                            <tr key={file.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/40 transition-colors">
                              <td className="px-4 py-3 flex items-center gap-3">
                                <div 
                                  className={`p-1.5 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200/50 dark:border-slate-800 ${isFolder ? 'cursor-pointer' : ''}`}
                                  onClick={() => isFolder ? navigateToFolder(file) : null}
                                >
                                  {getFileIcon(file.mimeType)}
                                </div>
                                <span 
                                  className={`font-bold text-slate-800 dark:text-slate-100 truncate max-w-xs ${isFolder ? 'cursor-pointer hover:underline hover:text-indigo-600 dark:hover:text-indigo-400' : ''}`}
                                  onClick={() => isFolder ? navigateToFolder(file) : null}
                                >
                                  {file.name}
                                </span>
                              </td>
                              <td className="px-4 py-3 hidden sm:table-cell font-semibold text-slate-400">
                                {isFolder ? '-' : formatSize(file.size)}
                              </td>
                              <td className="px-4 py-3 hidden sm:table-cell text-slate-400 font-medium max-w-[120px] truncate">
                                {isFolder ? 'Folder' : file.mimeType.split('/').pop()}
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="flex justify-end gap-1.5">
                                  {file.webViewLink && (
                                    <button
                                      onClick={() => handleCopyLink(file)}
                                      className="p-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-850 dark:hover:bg-slate-750 border border-slate-200/50 dark:border-slate-750 rounded-lg text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all"
                                      title="Salin tautan"
                                    >
                                      {copiedId === file.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                                    </button>
                                  )}
                                  {file.webViewLink && (
                                    <a
                                      href={file.webViewLink}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="p-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-850 dark:hover:bg-slate-750 border border-slate-200/50 dark:border-slate-750 rounded-lg text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all"
                                      title="Buka Berkas"
                                    >
                                      <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                  )}
                                  <button
                                    onClick={() => setShowDeleteConfirm(file)}
                                    className="p-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-850 dark:hover:bg-slate-750 border border-slate-200/50 dark:border-slate-750 rounded-lg text-slate-500 hover:text-rose-600 transition-all"
                                    title="Hapus"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

          </div>

        </div>
      )}

      {/* Delete Confirmation Modal (As per guidelines: MUST use a clean modal and NEVER window.confirm) */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 max-w-sm w-full space-y-4 text-center shadow-2xl"
            >
              <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto border border-rose-100 dark:border-rose-900/30">
                <AlertTriangle className="w-6 h-6 animate-pulse" />
              </div>

              <div className="space-y-1">
                <h3 className="text-base font-black text-slate-800 dark:text-slate-100">Konfirmasi Hapus</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Apakah Anda yakin ingin menghapus <strong>"{showDeleteConfirm.name}"</strong>? Tindakan ini permanen di Google Drive Anda.
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleDeleteConfirmed}
                  disabled={loading}
                  className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-200 dark:shadow-none"
                >
                  {loading ? 'Menghapus...' : 'Ya, Hapus Permanen'}
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-350 font-bold text-xs rounded-xl"
                >
                  Batal
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
