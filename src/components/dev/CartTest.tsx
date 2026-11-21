import { products } from '../../data/products'
import { useCart } from '../../hooks/useCart'

// TEMPORARY: delete this file (and its use in Home.tsx) after testing.
function CartTest() {
  const { items, count, subtotal, addItem, removeItem, setQuantity, clearCart } =
    useCart()

  const rose = products[0]
  const oud = products[3]

  return (
    <div className="fixed bottom-4 left-4 z-[70] max-w-xs rounded bg-white p-4 text-xs text-black shadow-lg">
      <p className="font-bold">Cart test (temporary)</p>
      <p className="mt-1">
        Count: {count} | Subtotal: ${subtotal}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded border px-2 py-1"
          onClick={() =>
            addItem({
              productId: rose.id,
              name: rose.name,
              size: rose.sizes[0].label,
              price: rose.sizes[0].price,
            })
          }
        >
          Add {rose.name} {rose.sizes[0].label}
        </button>
        <button
          type="button"
          className="rounded border px-2 py-1"
          onClick={() =>
            addItem({
              productId: rose.id,
              name: rose.name,
              size: rose.sizes[1].label,
              price: rose.sizes[1].price,
            })
          }
        >
          Add {rose.name} {rose.sizes[1].label}
        </button>
        <button
          type="button"
          className="rounded border px-2 py-1"
          onClick={() =>
            addItem(
              {
                productId: oud.id,
                name: oud.name,
                size: oud.sizes[0].label,
                price: oud.sizes[0].price,
              },
              3,
            )
          }
        >
          Add 3 {oud.name}
        </button>
        <button type="button" className="rounded border px-2 py-1" onClick={clearCart}>
          Clear
        </button>
      </div>

      <ul className="mt-3 space-y-1">
        {items.map((line) => (
          <li key={`${line.productId}-${line.size}`} className="flex items-center gap-2">
            <span className="flex-1">
              {line.name} ({line.size}) x {line.quantity}
            </span>
            <button
              type="button"
              className="rounded border px-1"
              onClick={() => setQuantity(line.productId, line.size, line.quantity - 1)}
            >
              -
            </button>
            <button
              type="button"
              className="rounded border px-1"
              onClick={() => setQuantity(line.productId, line.size, line.quantity + 1)}
            >
              +
            </button>
            <button
              type="button"
              className="rounded border px-1"
              onClick={() => removeItem(line.productId, line.size)}
            >
              x
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default CartTest