import Link from "next/link";

export default function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: { order?: string };
}) {
  return (
    <main className="wrap section">
      <div className="card p-8 max-w-2xl">
        <p className="kicker">ORDER CONFIRMED</p>
        <h1 className="h2 mt-2">Done. We got your order.</h1>

        <p className="lead mt-3 text-gray-700">
          Cash on Delivery — our team will contact you soon to confirm delivery.
        </p>

        <div className="mt-6 card bg-gray-50 border p-5">
          <p className="font-extrabold">Order ID</p>
          <p className="text-sm text-gray-700 mt-1">
            {searchParams.order ? searchParams.order : "—"}
          </p>
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/shop" className="btn btn-primary">
            Continue Shopping
          </Link>
          <Link href="/" className="btn btn-ghost">
            Back Home
          </Link>
        </div>
      </div>
    </main>
  );
}
