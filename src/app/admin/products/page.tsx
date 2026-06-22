import Link from "next/link";
import Image from "next/image";
import { getAllProducts } from "@/lib/admin-db";
import { fromPrice, totalInventory } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { setProductStatus, toggleFeatured } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminProducts() {
  let products;
  try {
    products = await getAllProducts();
  } catch {
    return (
      <p className="text-muted">
        Add <code>SUPABASE_SERVICE_ROLE_KEY</code> to manage works.
      </p>
    );
  }

  return (
    <div>
      <h1 className="font-display text-4xl">Works</h1>
      <p className="text-muted mt-2 text-sm">
        Manage availability, pricing, inventory, and sourcing.
      </p>

      <div className="mt-8 border border-line bg-paper">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left">
              <th className="px-5 py-3 font-medium">Work</th>
              <th className="px-5 py-3 font-medium">Price</th>
              <th className="px-5 py-3 font-medium">Stock</th>
              <th className="px-5 py-3 font-medium">Source</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Featured</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr
                key={p.id}
                className="border-b border-line last:border-0 align-middle hover:bg-canvas"
              >
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-12 w-10 shrink-0 overflow-hidden bg-canvas">
                      {p.hero_image && (
                        <Image
                          src={p.hero_image}
                          alt=""
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div>
                      <p className="font-medium">{p.title}</p>
                      <p className="text-muted text-xs capitalize">
                        {p.category}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3">{formatPrice(fromPrice(p))}</td>
                <td className="px-5 py-3">{totalInventory(p)}</td>
                <td className="px-5 py-3">
                  <span className="capitalize">{p.source}</span>
                </td>
                <td className="px-5 py-3">
                  <form action={setProductStatus} className="inline">
                    <input type="hidden" name="id" value={p.id} />
                    <select
                      name="status"
                      defaultValue={p.status}
                      className="border border-line bg-canvas px-2 py-1 text-xs capitalize outline-none focus:border-ink"
                    >
                      <option value="draft">draft</option>
                      <option value="available">available</option>
                      <option value="sold">sold</option>
                      <option value="archived">archived</option>
                    </select>
                    <button className="ml-2 text-xs underline underline-offset-2">
                      set
                    </button>
                  </form>
                </td>
                <td className="px-5 py-3">
                  <form action={toggleFeatured}>
                    <input type="hidden" name="id" value={p.id} />
                    <input
                      type="hidden"
                      name="featured"
                      value={String(p.featured)}
                    />
                    <button
                      className={`text-xs underline underline-offset-2 ${
                        p.featured ? "text-accent" : "text-muted"
                      }`}
                    >
                      {p.featured ? "yes" : "no"}
                    </button>
                  </form>
                </td>
                <td className="px-5 py-3 text-right">
                  <Link
                    href={`/admin/products/${p.id}`}
                    className="text-xs underline underline-offset-2 hover:text-accent"
                  >
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
