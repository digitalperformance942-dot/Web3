export default function Footer() {
  return (
    <footer className="mt-12 border-t border-gray-100 bg-white">
      <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row justify-between gap-3 text-sm text-gray-500">
        <span>© 2026 MGT — MetaGold Token | M5 Matrix (แยกสถาปัตยกรรมชัดเจน)</span>
        <span className="flex gap-4">
          <a href="/stake" className="hover:text-blue-600">Stake</a>
          <a href="/admin" className="hover:text-blue-600">Admin</a>
          <span>BSC Testnet/Mainnet</span>
        </span>
      </div>
    </footer>
  );
}
