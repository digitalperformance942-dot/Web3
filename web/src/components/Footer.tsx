export default function Footer() {
  return (
    <footer className="mt-8 border-t border-[#2B3139] bg-[#0B0E11]">
      <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row justify-between gap-3 text-sm text-[#848E9C]">
        <span>© 2026 MGT — MetaGold Token · BSC Testnet/Mainnet</span>
        <span className="flex gap-4">
          <a href="/stake" className="hover:text-[#F3BA2F]">Stake</a>
          <a href="/trade" className="hover:text-[#F3BA2F]">Trade</a>
          <a href="/network" className="hover:text-[#F3BA2F]">Network</a>
        </span>
      </div>
    </footer>
  );
}
