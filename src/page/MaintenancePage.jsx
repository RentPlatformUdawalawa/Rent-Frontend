import { Bike, Clock3, Mail, MapPin, MessageCircle, Phone, Wrench } from "lucide-react";

export default function MaintenancePage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 text-white flex items-center justify-center px-4 py-10">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.18),_transparent_32%),radial-gradient(circle_at_bottom_right,_rgba(14,116,144,0.16),_transparent_28%)]" />
      <div className="absolute inset-0 opacity-[0.035]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)", backgroundSize: "42px 42px" }} />

      <div className="relative w-full max-w-5xl">
        <div className="mx-auto max-w-3xl rounded-[2rem] border border-white/10 bg-white/[0.055] px-6 py-10 sm:px-12 sm:py-14 backdrop-blur-xl shadow-[0_30px_100px_rgba(0,0,0,.45)] text-center">
          <div className="mx-auto mb-7 flex w-fit items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-emerald-300">
            <Wrench size={15} />
            Maintenance in progress
          </div>

          <div className="relative mx-auto mb-7 flex h-28 w-28 items-center justify-center">
            <div className="absolute inset-0 rounded-full border border-emerald-400/25 animate-ping [animation-duration:2.5s]" />
            <div className="absolute inset-3 rounded-full border border-white/10" />
            <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-[0_16px_40px_rgba(16,185,129,.28)]">
              <Bike size={42} strokeWidth={2.2} />
            </div>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-[1.05]">
            We&apos;ll be back
            <span className="block mt-2 text-emerald-400">very soon.</span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-slate-300">
            DAM TOURS is getting a few improvements ready. Our bicycle and vehicle rental services will be available again shortly.
          </p>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <Clock3 size={19} className="mb-3 text-emerald-400" />
              <p className="text-xs uppercase tracking-wider text-slate-400">Updates</p>
              <p className="mt-1 text-sm font-bold text-white">Check back shortly</p>
            </div>
            <a href="tel:+94769131967" className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition hover:border-emerald-400/40 hover:bg-emerald-400/[0.07]">
              <Phone size={19} className="mb-3 text-emerald-400" />
              <p className="text-xs uppercase tracking-wider text-slate-400">Call / WhatsApp</p>
              <p className="mt-1 text-sm font-bold text-white">076 913 1967</p>
            </a>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <MapPin size={19} className="mb-3 text-emerald-400" />
              <p className="text-xs uppercase tracking-wider text-slate-400">Location</p>
              <p className="mt-1 text-sm font-bold text-white">Udawalawe</p>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="https://wa.me/94769131967?text=Hi%20DAM%20TOURS!%20I%20would%20like%20to%20make%20an%20inquiry."
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-black text-slate-950 transition hover:bg-emerald-400 hover:-translate-y-0.5"
            >
              <MessageCircle size={18} />
              Contact on WhatsApp
            </a>
            <a
              href="/"
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/[0.08]"
            >
              Try Homepage
            </a>
          </div>
        </div>

        <footer className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2 text-center text-xs text-slate-500">
          <span>© {new Date().getFullYear()} DAM TOURS</span>
          <span className="hidden sm:inline">•</span>
          <a href="mailto:damtours100@gmail.com" className="inline-flex items-center gap-1.5 hover:text-emerald-400">
            <Mail size={12} />
            damtours100@gmail.com
          </a>
        </footer>
      </div>
    </main>
  );
}
