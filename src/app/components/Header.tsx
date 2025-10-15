export default function Header() {
  return (
    <header className="bg-white shadow-sm border-b sticky top-0 z-10" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <div className="max-w-4xl mx-auto px-4 py-4 md:py-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center">
          📘 WordScope
        </h1>
        <p className="text-gray-600 mt-2 text-sm md:text-base">
          İngilizce kitaplarınız için akıllı okuma yardımcısı
        </p>
      </div>
    </header>
  );
}
