import Link from "next/link";

const COLUMNS = [
  {
    title: "Shop By Type",
    items: [
      "Home Kits",
      "Away Kits",
      "Retro Editions",
      "Player Version",
      "Fan Version",
    ],
  },
  {
    title: "Clubs",
    items: [
      "Real Madrid",
      "Barcelona",
      "Manchester United",
      "Liverpool",
      "PSG",
    ],
  },
  {
    title: "International",
    items: ["Argentina", "Brazil", "France", "Portugal", "Germany"],
  },
];

export default function MegaMenu() {
  return (
    <div className="absolute left-0 right-0 top-full bg-white border-t shadow-xl">
      <div className="wrap py-10 grid grid-cols-1 md:grid-cols-12 gap-8">
        {COLUMNS.map((col) => (
          <div key={col.title} className="md:col-span-3">
            <p className="text-sm font-extrabold mb-4">{col.title}</p>
            <ul className="space-y-2">
              {col.items.map((item) => (
                <li key={item}>
                  <Link
                    href="/shop"
                    className="text-sm text-gray-600 hover:text-red-600 transition"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="md:col-span-3 card p-6">
          <p className="kicker">FEATURED</p>
          <p className="mt-3 text-xl font-extrabold">Retro Vault</p>
          <p className="mt-2 text-sm text-gray-600">
            Legendary seasons. Limited stock.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-block text-sm font-semibold text-red-600"
          >
            Explore →
          </Link>
        </div>
      </div>
    </div>
  );
}
