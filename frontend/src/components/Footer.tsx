import Link from "next/link";

const SHOP = [
  { label: "All Jerseys", href: "/shop" },
  { label: "New Drops", href: "/shop" },
  { label: "Home Kits", href: "/shop" },
  { label: "Away Kits", href: "/shop" },
  { label: "Retro Editions", href: "/shop" },
  { label: "International", href: "/shop" },
];

const CLUBS = [
  { label: "Real Madrid", href: "/shop" },
  { label: "Barcelona", href: "/shop" },
  { label: "Manchester United", href: "/shop" },
  { label: "Liverpool", href: "/shop" },
  { label: "PSG", href: "/shop" },
  { label: "Inter Miami", href: "/shop" },
];

const SUPPORT = [
  { label: "Size Guide", href: "/shop" },
  { label: "Delivery Info", href: "/shop" },
  { label: "Exchange Policy", href: "/shop" },
  { label: "Contact", href: "/shop" },
];

const LEGAL = [
  { label: "Privacy Policy", href: "/shop" },
  { label: "Terms", href: "/shop" },
  { label: "Refund Policy", href: "/shop" },
];

function SocialIcon({ label }: { label: string }) {
  // simple “brand” icons (no external libs)
  return (
    <span className="footer-social" aria-label={label} title={label}>
      {label.slice(0, 1)}
    </span>
  );
}

export default function Footer() {
  return (
    <footer className="sg-footer">
      <div className="wrap py-14">
        {/* Top: Brand + CTA */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <p className="text-lg font-extrabold tracking-tight">
              <span className="text-red-500">SPORTS</span>{" "}
              <span className="text-white">GEAR</span>
            </p>

            <p className="mt-4 text-sm text-white/70 max-w-md leading-relaxed">
              Premium football jerseys — clean stitching, sharp prints, and a
              proper fit. Built for matchday energy. Accessories coming later.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              <span className="footer-chip">Football First</span>
              <span className="footer-chip">Premium Quality</span>
              <span className="footer-chip">White + Red</span>
              <span className="footer-chip">2026 Drops</span>
            </div>

            <div className="mt-7 flex items-center gap-3">
              <Link href="/shop" className="footer-btn">
                Shop Jerseys
              </Link>
              <Link href="/shop" className="footer-btn-ghost">
                View New Drops
              </Link>
            </div>

            <div className="mt-7 flex items-center gap-2">
              <SocialIcon label="Facebook" />
              <SocialIcon label="Instagram" />
              <SocialIcon label="TikTok" />
              <SocialIcon label="YouTube" />
            </div>
          </div>

          {/* Columns */}
          <div className="lg:col-span-7 grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <p className="footer-title">Shop</p>
              <ul className="mt-4 space-y-2">
                {SHOP.map((x) => (
                  <li key={x.label}>
                    <Link className="footer-link" href={x.href}>
                      {x.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="footer-title">Clubs</p>
              <ul className="mt-4 space-y-2">
                {CLUBS.map((x) => (
                  <li key={x.label}>
                    <Link className="footer-link" href={x.href}>
                      {x.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="footer-title">Support</p>
              <ul className="mt-4 space-y-2">
                {SUPPORT.map((x) => (
                  <li key={x.label}>
                    <Link className="footer-link" href={x.href}>
                      {x.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="footer-title">Legal</p>
              <ul className="mt-4 space-y-2">
                {LEGAL.map((x) => (
                  <li key={x.label}>
                    <Link className="footer-link" href={x.href}>
                      {x.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-6 footer-cta">
                <p className="text-white font-extrabold tracking-tight">
                  Drop Alerts
                </p>
                <p className="text-xs text-white/70 mt-1">
                  Get notified for new kits.
                </p>
                <div className="mt-3 flex gap-2">
                  <input
                    className="footer-input"
                    placeholder="Email / WhatsApp"
                  />
                  <button className="footer-mini-btn" type="button">
                    Go
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
          <p className="text-xs text-white/55">
            © {new Date().getFullYear()} Sports Gear. All rights reserved.
          </p>

          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
            <span className="text-white/55">Dhaka • Bangladesh</span>
            <span className="text-white/20">•</span>
            <span className="text-white/55">Premium football jerseys</span>
            <span className="text-white/20">•</span>
            <Link className="footer-link text-xs" href="/shop">
              Terms
            </Link>
            <Link className="footer-link text-xs" href="/shop">
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
