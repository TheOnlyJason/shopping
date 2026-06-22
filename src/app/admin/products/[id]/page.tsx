import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductForEdit } from "@/lib/admin-db";
import { updateProduct } from "../../actions";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

const field =
  "mt-1 w-full border border-line bg-canvas px-3 py-2.5 text-sm outline-none focus:border-ink";

export default async function EditProduct({ params }: { params: Params }) {
  const { id } = await params;
  const product = await getProductForEdit(id);
  if (!product) notFound();

  return (
    <div className="max-w-3xl">
      <Link href="/admin/products" className="text-muted text-xs hover:text-ink">
        ← Back to works
      </Link>
      <h1 className="font-display mt-4 text-4xl">{product.title}</h1>

      <form action={updateProduct} className="mt-8 space-y-8">
        <input type="hidden" name="id" value={product.id} />

        {/* Details */}
        <section className="border border-line bg-paper p-6">
          <p className="eyebrow mb-4">Details</p>
          <div className="space-y-4">
            <label className="block text-xs">
              <span className="text-muted">Title</span>
              <input name="title" defaultValue={product.title} className={field} />
            </label>
            <label className="block text-xs">
              <span className="text-muted">Subtitle</span>
              <input
                name="subtitle"
                defaultValue={product.subtitle ?? ""}
                className={field}
              />
            </label>
            <label className="block text-xs">
              <span className="text-muted">Medium</span>
              <input
                name="medium"
                defaultValue={product.medium ?? ""}
                className={field}
              />
            </label>
            <label className="block text-xs">
              <span className="text-muted">Description</span>
              <textarea
                name="description"
                rows={3}
                defaultValue={product.description ?? ""}
                className={field}
              />
            </label>
            <label className="block text-xs">
              <span className="text-muted">Status</span>
              <select name="status" defaultValue={product.status} className={field}>
                <option value="draft">draft</option>
                <option value="available">available</option>
                <option value="sold">sold</option>
                <option value="archived">archived</option>
              </select>
            </label>
          </div>
        </section>

        {/* Variants */}
        <section className="border border-line bg-paper p-6">
          <p className="eyebrow mb-4">Pricing & inventory</p>
          <div className="space-y-4">
            {product.variants.map((v) => (
              <div
                key={v.id}
                className="grid grid-cols-[1fr_auto_auto] items-end gap-3 border-b border-line pb-4 last:border-0 last:pb-0"
              >
                <input type="hidden" name="variant_id" value={v.id} />
                <div className="text-sm">
                  <p className="font-medium">{v.name}</p>
                  <p className="text-muted text-xs">{v.sku}</p>
                </div>
                <label className="block text-xs">
                  <span className="text-muted">Price (USD)</span>
                  <input
                    name={`price_${v.id}`}
                    type="number"
                    step="0.01"
                    defaultValue={v.price}
                    className="mt-1 w-28 border border-line bg-canvas px-3 py-2 text-sm outline-none focus:border-ink"
                  />
                </label>
                <label className="block text-xs">
                  <span className="text-muted">Inventory</span>
                  <input
                    name={`inventory_${v.id}`}
                    type="number"
                    defaultValue={v.inventory}
                    className="mt-1 w-24 border border-line bg-canvas px-3 py-2 text-sm outline-none focus:border-ink"
                  />
                </label>
              </div>
            ))}
          </div>
        </section>

        {/* Sourcing / resale */}
        <section className="border border-line bg-paper p-6">
          <p className="eyebrow mb-1">Sourcing & resale</p>
          <p className="text-muted mb-4 text-xs leading-relaxed">
            For works you resell from another site at a markup. Set the source
            to “supplier”, record your cost and markup, and the margin is tracked
            for you. (Automated import comes later — the data model is ready.)
          </p>
          <div className="space-y-4">
            <label className="block text-xs">
              <span className="text-muted">Source</span>
              <select name="source" defaultValue={product.source} className={field}>
                <option value="own">own — my original work</option>
                <option value="supplier">supplier — resold</option>
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs">
                <span className="text-muted">Supplier name</span>
                <input
                  name="supplier_name"
                  defaultValue={product.supplier_name ?? ""}
                  className={field}
                />
              </label>
              <label className="block text-xs">
                <span className="text-muted">Supplier URL</span>
                <input
                  name="supplier_url"
                  defaultValue={product.supplier_url ?? ""}
                  placeholder="https://…"
                  className={field}
                />
              </label>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <label className="block text-xs">
                <span className="text-muted">My cost (USD)</span>
                <input
                  name="supplier_cost"
                  type="number"
                  step="0.01"
                  defaultValue={product.supplier_cost ?? ""}
                  className={field}
                />
              </label>
              <label className="block text-xs">
                <span className="text-muted">Markup type</span>
                <select
                  name="markup_type"
                  defaultValue={product.markup_type ?? ""}
                  className={field}
                >
                  <option value="">none</option>
                  <option value="percent">percent</option>
                  <option value="fixed">fixed</option>
                </select>
              </label>
              <label className="block text-xs">
                <span className="text-muted">Markup value</span>
                <input
                  name="markup_value"
                  type="number"
                  step="0.01"
                  defaultValue={product.markup_value ?? ""}
                  className={field}
                />
              </label>
            </div>
          </div>
        </section>

        <div className="flex gap-3">
          <button className="bg-ink px-8 py-3.5 text-xs uppercase tracking-[0.18em] text-paper">
            Save changes
          </button>
          <Link
            href="/admin/products"
            className="border border-line px-8 py-3.5 text-xs uppercase tracking-[0.18em]"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
