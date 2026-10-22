'use client';

import { useState, ChangeEvent } from 'react';
import QRCode from 'qrcode';
import { uploadPDFAction } from './actions';

export default function QRGenerator() {
  const [mode, setMode] = useState<'link' | 'pdf'>('link');
  const [link, setLink] = useState<string>('');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [qrImageUrl, setQrImageUrl] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleLinkChange = (e: ChangeEvent<HTMLInputElement>) => {
    setLink(e.target.value);
    setQrImageUrl('');
    setError('');
  };

  // const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
  //   if (e.target.files && e.target.files[0]) {
  //     const file = e.target.files[0];
  //     if (file.type !== 'application/pdf') {
  //       setError('Please upload a valid PDF file.');
  //       return;
  //     }
  //     setPdfFile(file);
  //     setQrImageUrl('');
  //     setError('');
  //   }
  // };
const handleFileChange = (
  e: ChangeEvent<HTMLInputElement>
) => {
  if (e.target.files && e.target.files[0]) {
    const file = e.target.files[0];

    if (file.type !== "application/pdf") {
      setError("Please upload a valid PDF file.");
      return;
    }

    const maxSize = 10 * 1024 * 1024; // 10 MB

    if (file.size > maxSize) {
      setError("PDF file size must be 20 MB or less.");
      e.target.value = "";
      return;
    }

    setPdfFile(file);
    setQrImageUrl("");
    setError("");
  }
};
  const generateQRCode = async () => {
    setLoading(true);
    setError('');
    try {
      let dataToEncode = '';

      if (mode === 'link') {
        if (!link) throw new Error('Please enter a valid URL.');
        dataToEncode = link;
      } else {
        if (!pdfFile) throw new Error('Please upload a PDF file.');

        const formData = new FormData();
        formData.append('file', pdfFile);

        const result = await uploadPDFAction(formData);

        if (!result.success || !result.url) {
          throw new Error(result.error || 'Failed to upload PDF.');
        }
        
        dataToEncode = `${window.location.origin}${result.url}`;
      }

      const qrDataUrl = await QRCode.toDataURL(dataToEncode, {
        width: 400,
        margin: 2,
        color: {
          dark: '#03030c',
          light: '#FFFFFF',
        },
      });

      setQrImageUrl(qrDataUrl);
    } catch (err: any) {
      setError(err.message || 'Something went wrong generating the QR Code.');
    } finally {
      setLoading(false);
    }
  };

  const downloadQR = () => {
    if (!qrImageUrl) return;
    const downloadLink = document.createElement('a');
    downloadLink.href = qrImageUrl;
    downloadLink.download = `qr-code-${Date.now()}.png`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  return (
    <>
    
    <div className="relative min-h-screen bg-[#03030c] text-gray-200 flex flex-col items-center justify-center p-4 md:p-6 overflow-hidden">
      <header className="absolute top-0 left-0 right-0 w-full p-6 flex flex-col items-center justify-center z-20 border-b border-white/[0.03] bg-[#03030c]/40 backdrop-blur-md">
        <div className="flex flex-col items-center gap-2">
          <img 
            src="/be.a.raj-logo.png" 
            alt="be.a.raj Logo" 
            className="h-15 w-auto md:h-24 object-contain filter drop-shadow-[0_0_12px_rgba(234,179,8,0.25)]"
            style={{ filter: 'invert(1)' }} 
          />
        </div>
      </header>
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-900/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-60 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-yellow-600/10 rounded-full blur-[150px] pointer-events-none" />

      <main className="relative z-10 w-full max-w-md bg-white/[0.03] backdrop-blur-xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-2xl p-6 md:p-8 mt-32 md:mt-24 transition-all duration-300">
        
        <div className="text-center mb-6">
          <h2 className="text-xl md:text-2xl font-extrabold text-white tracking-tight">
            QR Studio
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Generate QR codes instantly for links and PDFs.
          </p>
        </div>
        <div className="flex bg-black/40 p-1 rounded-xl mb-6 border border-white/[0.04]">
          <button
            onClick={() => { setMode('link'); setQrImageUrl(''); setError(''); }}
            className={`flex-1 py-2 md:py-2.5 text-xs md:text-sm font-medium tracking-wide rounded-lg transition-all duration-200 ${
              mode === 'link' 
                ? 'bg-gradient-to-r from-yellow-600/30 to-yellow-500/20 text-yellow-400 border border-yellow-500/30 shadow-[0_0_15px_rgba(202,138,4,0.15)]' 
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Destination Link
          </button>
          <button
            onClick={() => { setMode('pdf'); setQrImageUrl(''); setError(''); }}
            className={`flex-1 py-2 md:py-2.5 text-xs md:text-sm font-medium tracking-wide rounded-lg transition-all duration-200 ${
              mode === 'pdf' 
                ? 'bg-gradient-to-r from-yellow-600/30 to-yellow-500/20 text-yellow-400 border border-yellow-500/30 shadow-[0_0_15px_rgba(202,138,4,0.15)]' 
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            PDF Document
          </button>
        </div>
        <div className="space-y-4 mb-6">
          {mode === 'link' ? (
            <div>
              <label className="block text-[10px] md:text-xs uppercase tracking-wider text-gray-400 mb-2 font-medium">Target URL</label>
              <input
                type="url"
                placeholder="Paste your link here..."
                value={link || ''}
                onChange={handleLinkChange}
                className="w-full bg-black/30 border border-white/[0.1] rounded-xl px-4 py-2.5 md:py-3 text-xs md:text-sm text-white placeholder-gray-600 outline-none focus:border-yellow-500/50 focus:ring-1 focus:ring-yellow-500/30 transition-all duration-200"
              />
            </div>
          ) : (
            <div>
              <label className="block text-[10px] md:text-xs uppercase tracking-wider text-gray-400 mb-2 font-medium">Upload Document</label>
              <div className="relative group flex flex-col items-center justify-center border border-dashed border-white/[0.15] hover:border-yellow-500/40 bg-black/20 rounded-xl p-4 transition-all duration-200 cursor-pointer">
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                />
                <span className="text-xs text-gray-400 group-hover:text-yellow-400 transition duration-150 text-center">
                  {pdfFile ? 'Replace current file' : 'Click or drag PDF here'}
                </span>
                {pdfFile && (
                  <span className="text-[11px] text-yellow-500 font-medium mt-2 max-w-[220px] truncate block bg-yellow-500/10 px-2 py-0.5 rounded border border-yellow-500/20">
                    ✓ {pdfFile.name}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-950/40 border border-red-500/20 text-red-400 text-xs py-2 px-3 rounded-lg mb-4 text-center">
            {error}
          </div>
        )}
        <button
          onClick={generateQRCode}
          disabled={loading}
          className="w-full relative group overflow-hidden bg-gradient-to-r from-gray-800 to-gray-900 border border-white/[0.1] hover:border-yellow-500/40 text-white text-xs md:text-sm font-semibold tracking-wider uppercase py-3 px-4 rounded-xl transition duration-300 disabled:opacity-40"
        >
          <div className="absolute inset-0 bg-yellow-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
          <span className="relative z-10 text-gray-200 group-hover:text-yellow-400 transition-colors duration-200">
            {loading ? 'Processing Stream...' : 'Make a Wish (Generate)'}
          </span>
        </button>

        {qrImageUrl && (
          <div className="mt-6 md:mt-8 flex flex-col items-center border-t border-white/[0.08] pt-6 mb-5">
            <div className="bg-white p-3 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-white/[0.1]">
              <img src={qrImageUrl} alt="Generated Corporate QR Code" className="w-40 h-40 md:w-44 md:h-44 rounded-lg" />
            </div>
            
            <button
              onClick={downloadQR}
              className="mt-8 text-[10px] md:text-xs font-semibold tracking-widest uppercase text-yellow-500 hover:text-yellow-400 transition-all duration-200 flex items-center gap-2.5"
            >
              Download QR Code <span style={{transform:"rotate(90deg)"}}>➔</span>
            </button>
          </div>
        )}

      </main>
    
      <p className="mt-6 md:mt-8 text-[9px] tracking-widest text-gray-600 uppercase z-10">
        © {new Date().getFullYear()} Made with ❤️ by <a href="https://raj-rathor.netlify.app/" target="_blank" rel="noopener noreferrer" className="text-yellow-500 hover:text-yellow-400 transition duration-200">Rajesh Rathore</a>
      </p>
    </div>
    </>
  );
}