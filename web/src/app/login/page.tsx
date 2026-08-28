"use client";

import { useState } from "react";
import Link from "next/link";
import LanguageSwitcher from "@/components/LanguageSwitcher";

const I18N: Record<string, any> = {
  TH: { title: "เข้าสู่ระบบ", subtitle: "ยินดีต้อนรับกลับสู่ MetaGold", email: "อีเมลหรือชื่อผู้ใช้", emailPh: "กรอกอีเมลหรือชื่อผู้ใช้", pass: "รหัสผ่าน", passPh: "กรอกรหัสผ่าน", login: "เข้าสู่ระบบ", forgot: "ลืมรหัสผ่าน?", noAccount: "ยังไม่มีบัญชี?", signup: "สมัครสมาชิก", or: "หรือ", connectWallet: "เชื่อมต่อกระเป๋า", secure: "ปลอดภัยด้วย Web3 • BSC" },
  MY: { title: "Log Masuk", subtitle: "Selamat kembali ke MetaGold", email: "E-mel atau nama pengguna", emailPh: "Masukkan e-mel", pass: "Kata laluan", passPh: "Masukkan kata laluan", login: "Log Masuk", forgot: "Lupa kata laluan?", noAccount: "Tiada akaun?", signup: "Daftar", or: "atau", connectWallet: "Sambung Wallet", secure: "Selamat dengan Web3 • BSC" },
  ID: { title: "Masuk", subtitle: "Selamat datang kembali di MetaGold", email: "Email atau username", emailPh: "Masukkan email", pass: "Kata sandi", passPh: "Masukkan kata sandi", login: "Masuk", forgot: "Lupa kata sandi?", noAccount: "Belum punya akun?", signup: "Daftar", or: "atau", connectWallet: "Hubungkan Wallet", secure: "Aman dengan Web3 • BSC" },
  KH: { title: "ចូលគណនី", subtitle: "ស្វាគមន៍ត្រឡប់មក MetaGold", email: "អ៊ីមែល ឬឈ្មោះអ្នកប្រើ", emailPh: "បញ្ចូលអ៊ីមែល", pass: "ពាក្យសម្ងាត់", passPh: "បញ្ចូលពាក្យសម្ងាត់", login: "ចូលគណនី", forgot: "ភ្លេចពាក្យសម្ងាត់?", noAccount: "មិនទាន់មានគណនី?", signup: "ចុះឈ្មោះ", or: "ឬ", connectWallet: "ភ្ជាប់ Wallet", secure: "សុវត្ថិភាព Web3 • BSC" },
  VN: { title: "Đăng nhập", subtitle: "Chào mừng trở lại MetaGold", email: "Email hoặc tên đăng nhập", emailPh: "Nhập email", pass: "Mật khẩu", passPh: "Nhập mật khẩu", login: "Đăng nhập", forgot: "Quên mật khẩu?", noAccount: "Chưa có tài khoản?", signup: "Đăng ký", or: "hoặc", connectWallet: "Kết nối Ví", secure: "An toàn với Web3 • BSC" },
  LA: { title: "ເຂົ້າສູ່ລະບົບ", subtitle: "ຍິນດີຕ້ອນຮັບກັບ MetaGold", email: "ອີເມວ ຫຼື ຊື່ຜູ້ໃຊ້", emailPh: "ປ້ອນອີເມວ", pass: "ລະຫັດຜ່ານ", passPh: "ປ້ອນລະຫັດຜ່ານ", login: "ເຂົ້າສູ່ລະບົບ", forgot: "ລືມລະຫັດຜ່ານ?", noAccount: "ຍັງບໍ່ມີບັນຊີ?", signup: "ສະໝັກສະມາຊິກ", or: "ຫຼື", connectWallet: "ເຊື່ອມຕໍ່ກະເປົາ", secure: "ປອດໄພດ້ວຍ Web3 • BSC" },
};

export default function LoginPage() {
  const [lang, setLang] = useState("TH");
  const [showPass, setShowPass] = useState(false);
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const t = I18N[lang] || I18N.TH;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (!email || !pass) { setMsg("กรุณากรอกข้อมูลให้ครบ"); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 900));
    setLoading(false);
    setMsg("เข้าสู่ระบบสำเร็จ (mock) — เชื่อม backend /api/auth/login ใน Phase ถัดไป");
  };

  return (
    <div className="flex-1 flex flex-col bg-[#0b0e14]">
      {/* Language bar */}
      <div className="flex justify-end px-4 pt-3">
        <LanguageSwitcher value={lang} onChange={setLang} />
      </div>

      {/* Center card — mobile shell */}
      <div className="flex-1 flex items-start md:items-center justify-center px-4 py-6 md:py-10">
        <div className="w-full max-w-[420px]">
          {/* Logo / Title */}
          <div className="text-center mb-6">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-[#F3BA2F] via-[#FFD76D] to-[#e8a0c8] flex items-center justify-center shadow-lg shadow-[#F3BA2F]/20">
              <span className="text-[#0B0E11] font-black text-xl">M</span>
            </div>
            <h1 className="mt-3 text-[22px] font-black text-white tracking-tight">{t.title}</h1>
            <p className="text-sm text-[#848E9C] mt-1">{t.subtitle}</p>
          </div>

          {/* Card */}
          <div className="crypto-card p-5 md:p-6">
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-[#EAECEF]">{t.email}</label>
                <div className="mt-1.5 relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#848E9C] text-sm">✉</span>
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.emailPh}
                    className="w-full pl-9 pr-3 py-3 rounded-xl bg-[#0b0e14] border border-[#2B3139] text-white text-sm placeholder:text-[#5E6673] focus:outline-none focus:border-[#F3BA2F]"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-[#EAECEF]">{t.pass}</label>
                  <Link href="#" className="text-xs text-[#F3BA2F] hover:underline">{t.forgot}</Link>
                </div>
                <div className="mt-1.5 relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#848E9C] text-sm">🔒</span>
                  <input
                    type={showPass ? "text" : "password"}
                    value={pass}
                    onChange={(e) => setPass(e.target.value)}
                    placeholder={t.passPh}
                    className="w-full pl-9 pr-10 py-3 rounded-xl bg-[#0b0e14] border border-[#2B3139] text-white text-sm placeholder:text-[#5E6673] focus:outline-none focus:border-[#F3BA2F]"
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#848E9C] text-xs">
                    {showPass ? "ซ่อน" : "ดู"}
                  </button>
                </div>
              </div>

              {msg && (
                <div className="rounded-xl bg-[#F3BA2F]/10 border border-[#F3BA2F]/20 px-3 py-2.5 text-xs text-[#F3BA2F]">{msg}</div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl font-black text-[#0B0E11] disabled:opacity-60"
                style={{ background: "linear-gradient(90deg, #F3BA2F 0%, #e8a0c8 100%)" }}
              >
                {loading ? "กำลังเข้าสู่ระบบ..." : t.login}
              </button>

              <div className="flex items-center gap-3">
                <span className="flex-1 h-px bg-[#2B3139]" />
                <span className="text-xs text-[#5E6673]">{t.or}</span>
                <span className="flex-1 h-px bg-[#2B3139]" />
              </div>

              <Link href="/" className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-[#0b0e14] border border-[#2B3139] text-white text-sm font-bold hover:bg-[#1E2329]">
                <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-[11px]">🦊</span> {t.connectWallet}
              </Link>
            </form>

            <p className="text-center text-xs text-[#848E9C] mt-5">
              {t.noAccount} <Link href="#" className="text-[#F3BA2F] font-bold hover:underline">{t.signup}</Link>
            </p>
            <p className="text-center text-[11px] text-[#5E6673] mt-3">{t.secure}</p>
          </div>

          <p className="text-center text-[11px] text-[#5E6673] mt-4">MGT · Dark Luxury · Gold-Black · BSC</p>
        </div>
      </div>
    </div>
  );
}
