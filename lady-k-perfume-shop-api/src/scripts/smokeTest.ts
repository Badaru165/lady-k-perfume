import '../config' // loads the .env file (we need the admin login from it)

const BASE = `http://localhost:${process.env.PORT || 4000}`

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = any

type Result = { status: number; body: Json; cookie: string | undefined }

// Sends one request to the server, like a browser would, and remembers cookies.
async function call(
  method: string,
  path: string,
  options: { body?: unknown; cookie?: string } = {},
): Promise<Result> {
  const response = await fetch(BASE + path, {
    method,
    headers: {
      ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(options.cookie ? { Cookie: options.cookie } : {}),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  })

  const setCookies =
    (
      response.headers as unknown as { getSetCookie?: () => string[] }
    ).getSetCookie?.() ?? []

  const text = await response.text()
  let body: Json 

  try {
    body = text ? JSON.parse(text) : {}
  } catch {
    body = { raw: text }
  }

  return {
    status: response.status,
    body,
    cookie: setCookies.map((cookie) => cookie.split(';')[0]).join('; ') || undefined,
  }
}

let total = 0
let failed = 0

function check(name: string, passed: boolean, detail = '') {
  total += 1
  if (!passed) failed += 1
  console.log(`${passed ? 'PASS' : 'FAIL'}  ${name}${!passed && detail ? `   (${detail})` : ''}`)
}

function section(title: string) {
  console.log(`\n--- ${title} ---`)
}

const stamp = Date.now()

const customerDetails = (email: string) => ({
  fullName: 'Smoke Tester',
  email,
  phone: '+234 801 234 5678',
  address: '12 Sample Street',
  city: 'Lagos',
  state: 'Lagos',
  country: 'Nigeria',
})

async function run() {
  // ---------- Server and products ----------
  section('Server and products')

  const health = await call('GET', '/api/health')
  check('The server is running', health.status === 200 && health.body.status === 'ok')

  const productList = await call('GET', '/api/products')
  const products: Json[] = Array.isArray(productList.body) ? productList.body : []
  check('The products list has products', products.length > 0, `${products.length} found`)

  const product = products.find((item) => item.inStock && item.sizes?.length > 0)
  if (!product) {
    check('There is an in-stock product to order', false, 'run: npm run seed:reset')
    return
  }

  const size = product.sizes[0]

  const one = await call('GET', `/api/products/${product.id}`)
  check('One product can be fetched', one.status === 200 && one.body.id === product.id)

  const missing = await call('GET', '/api/products/does-not-exist')
  check('An unknown product gives 404', missing.status === 404)

  // ---------- Accounts ----------
  section('Accounts')

  const customerEmail = `smoke-${stamp}@example.com`
  const registered = await call('POST', '/api/auth/register', {
    body: { name: 'Smoke Tester', email: customerEmail, password: 'password123' },
  })
  check('Registering works (201)', registered.status === 201, String(registered.status))
  check('A new account is a customer', registered.body.user?.role === 'customer')
  check('A session cookie is given', Boolean(registered.cookie))

  const customerCookie = registered.cookie

  const me = await call('GET', '/api/auth/me', { cookie: customerCookie })
  check('"Who am I" knows the customer', me.status === 200 && me.body.user?.email === customerEmail)

  const badRegister = await call('POST', '/api/auth/register', {
    body: { name: 'A', email: 'not-an-email', password: '123' },
  })
  check('A bad registration is refused (400)', badRegister.status === 400)

  const duplicate = await call('POST', '/api/auth/register', {
    body: { name: 'Smoke Tester', email: customerEmail, password: 'password123' },
  })
  check('The same email twice is refused (409)', duplicate.status === 409)

  const wrongPassword = await call('POST', '/api/auth/login', {
    body: { email: customerEmail, password: 'wrong-password' },
  })
  const unknownEmail = await call('POST', '/api/auth/login', {
    body: { email: `nobody-${stamp}@example.com`, password: 'password123' },
  })
  check('A wrong password is refused (401)', wrongPassword.status === 401)
  check(
    'A wrong password and an unknown email give the SAME message',
    wrongPassword.body.error === unknownEmail.body.error && unknownEmail.status === 401,
  )

  // ---------- Roles ----------
  section('Roles (the server decides)')

  const anonymousAdmin = await call('GET', '/api/admin/users')
  check('Admin area without signing in: 401', anonymousAdmin.status === 401)

  const customerAdmin = await call('GET', '/api/admin/users', { cookie: customerCookie })
  check('Admin area as a customer: 403', customerAdmin.status === 403)

  const customerProduct = await call('POST', '/api/admin/products', {
    cookie: customerCookie,
    body: {},
  })
  check('A customer cannot add products: 403', customerProduct.status === 403)

  // ---------- Orders ----------
  section('Orders (the server calculates the prices)')

  const guestEmail = `guest-${stamp}@example.com`
  const guestOrder = await call('POST', '/api/orders', {
    body: {
      // "price: 1" is a cheating attempt. The server must ignore it.
      items: [{ productId: product.id, size: size.label, quantity: 2, price: 1 }],
      customer: customerDetails(guestEmail),
      paymentMethod: 'pay-on-delivery',
    },
  })
  const order = guestOrder.body.order

  check('A guest can place an order (201)', guestOrder.status === 201, String(guestOrder.status))
  check(
    'A fake price from the browser is IGNORED',
    order?.subtotal === size.price * 2,
    `subtotal was ${order?.subtotal}, expected ${size.price * 2}`,
  )
  check('Total = subtotal + shipping', order?.total === order?.subtotal + order?.shipping)
  check('A new order starts as "placed" with one event', order?.status === 'placed' && order?.events?.length === 1)

  const orderId: string = order?.id ?? ''

  const unknownProduct = await call('POST', '/api/orders', {
    body: {
      items: [{ productId: 'does-not-exist', size: '50 ml', quantity: 1 }],
      customer: customerDetails(guestEmail),
      paymentMethod: 'demo-card',
    },
  })
  check('An unknown product is refused (400)', unknownProduct.status === 400)

  const emptyCart = await call('POST', '/api/orders', {
    body: { items: [], customer: customerDetails(guestEmail), paymentMethod: 'demo-card' },
  })
  check('An empty cart is refused (400)', emptyCart.status === 400)

  const signedInOrder = await call('POST', '/api/orders', {
    cookie: customerCookie,
    body: {
      items: [{ productId: product.id, size: size.label, quantity: 1 }],
      customer: customerDetails(customerEmail),
      paymentMethod: 'demo-card',
    },
  })
  check('A signed-in customer can order (201)', signedInOrder.status === 201)

  const mine = await call('GET', '/api/orders/mine', { cookie: customerCookie })
  check('"My orders" lists the customer\'s order', Array.isArray(mine.body) && mine.body.length >= 1)

  const trackRight = await call('POST', '/api/orders/track', {
    body: { orderId, email: guestEmail },
  })
  check('Tracking with the right email works', trackRight.status === 200 && trackRight.body.order?.id === orderId)

  const trackWrong = await call('POST', '/api/orders/track', {
    body: { orderId, email: 'someone-else@example.com' },
  })
  check('Tracking with the WRONG email is refused (404)', trackWrong.status === 404)

  const othersOrder = await call('GET', `/api/orders/${orderId}`, { cookie: customerCookie })
  check("A customer cannot open someone else's order (404)", othersOrder.status === 404)

  // ---------- Admin: orders ----------
  section('Admin: orders and tracking')

  const adminLogin = await call('POST', '/api/auth/login', {
    body: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD },
  })
  check(
    'The admin can sign in (check ADMIN_EMAIL and ADMIN_PASSWORD in .env)',
    adminLogin.status === 200 && adminLogin.body.user?.role === 'admin',
    String(adminLogin.status),
  )

  const adminCookie = adminLogin.cookie
  if (!adminCookie) {
    check('The remaining admin checks need an admin login', false)
    return
  }

  const adminList = await call('GET', '/api/admin/orders', { cookie: adminCookie })
  check(
    'The admin sees the new order in the list',
    Array.isArray(adminList.body) && adminList.body.some((item: Json) => item.id === orderId),
  )

  const stats = await call('GET', '/api/admin/stats', { cookie: adminCookie })
  check(
    'The dashboard numbers are returned',
    stats.status === 200 &&
      typeof stats.body.totalOrders === 'number' &&
      typeof stats.body.revenue === 'number',
  )

  const statusUrl = `/api/admin/orders/${orderId}/status`

  const toProcessing = await call('PATCH', statusUrl, {
    cookie: adminCookie,
    body: { status: 'processing' },
  })
  check('The admin can move an order to "processing"', toProcessing.status === 200 && toProcessing.body.order?.status === 'processing')

  const shipNoTracking = await call('PATCH', statusUrl, {
    cookie: adminCookie,
    body: { status: 'shipped' },
  })
  check('Shipping without a tracking number is refused (400)', shipNoTracking.status === 400)

  const shipped = await call('PATCH', statusUrl, {
    cookie: adminCookie,
    body: {
      status: 'shipped',
      carrier: 'Demo Courier',
      trackingNumber: 'LKT-12345678',
      location: 'Dispatch centre',
      note: 'On its way to you.',
    },
  })
  check(
    'Shipping with a carrier and tracking number works',
    shipped.status === 200 &&
      shipped.body.order?.status === 'shipped' &&
      shipped.body.order?.trackingNumber === 'LKT-12345678',
  )

  const backwards = await call('PATCH', statusUrl, {
    cookie: adminCookie,
    body: { status: 'processing' },
  })
  check('Moving an order BACKWARDS is refused (400)', backwards.status === 400)

  const trackAfter = await call('POST', '/api/orders/track', {
    body: { orderId, email: guestEmail },
  })
  check(
    'The CUSTOMER sees the admin\'s updates (3 events)',
    trackAfter.status === 200 && trackAfter.body.order?.events?.length === 3,
    `${trackAfter.body.order?.events?.length} events`,
  )

  // ---------- Admin: products ----------
  section('Admin: products')

  const newProduct = await call('POST', '/api/admin/products', {
    cookie: adminCookie,
    body: {
      name: `Smoke Test ${stamp}`,
      description: 'A made-up fragrance used only to test the server.',
      categories: ['unisex'],
      sizes: [{ label: '50 ml', price: 100000 }],
      notes: { top: ['Lemon'], heart: ['Lavender'], base: ['Cedar'] },
      featured: false,
      isNew: true,
      popular: false,
      inStock: true,
    },
  })
  check('The admin can add a product (201)', newProduct.status === 201, String(newProduct.status))

  const productId: string = newProduct.body.product?.id ?? ''

  const duplicateProduct = await call('POST', '/api/admin/products', {
    cookie: adminCookie,
    body: {
      name: `Smoke Test ${stamp}`,
      description: 'A made-up fragrance used only to test the server.',
      categories: ['unisex'],
      sizes: [{ label: '50 ml', price: 100000 }],
      notes: { top: ['Lemon'], heart: ['Lavender'], base: ['Cedar'] },
      featured: false,
      isNew: true,
      popular: false,
      inStock: true,
    },
  })
  check('A duplicate product name is refused (409)', duplicateProduct.status === 409)

  const badProduct = await call('POST', '/api/admin/products', {
    cookie: adminCookie,
    body: { name: 'X', sizes: [] },
  })
  check('An invalid product is refused (400)', badProduct.status === 400)

  const publicList = await call('GET', '/api/products')
  check(
    'The new product is visible to everyone',
    Array.isArray(publicList.body) && publicList.body.some((item: Json) => item.id === productId),
  )

  const outOfStock = await call('PATCH', `/api/admin/products/${productId}/stock`, {
    cookie: adminCookie,
    body: { inStock: false },
  })
  check('The admin can mark a product out of stock', outOfStock.status === 200 && outOfStock.body.product?.inStock === false)

  const orderOutOfStock = await call('POST', '/api/orders', {
    body: {
      items: [{ productId, size: '50 ml', quantity: 1 }],
      customer: customerDetails(guestEmail),
      paymentMethod: 'demo-card',
    },
  })
  check('An out-of-stock product cannot be ordered (409)', orderOutOfStock.status === 409)

  const removed = await call('DELETE', `/api/admin/products/${productId}`, {
    cookie: adminCookie,
  })
  check('The admin can delete a product (204)', removed.status === 204)

  const gone = await call('GET', `/api/products/${productId}`)
  check('A deleted product is gone (404)', gone.status === 404)

  // ---------- Sign out ----------
  section('Signing out')

  const loggedOut = await call('POST', '/api/auth/logout', { cookie: customerCookie })
  check('Signing out works (204)', loggedOut.status === 204)

  const afterLogout = await call('GET', '/api/auth/me', { cookie: customerCookie })
  check('The old cookie stops working after signing out (401)', afterLogout.status === 401)
}

try {
  await run()
} catch (error) {
  console.log('\nCould not reach the server.')
  console.log('Is it running? Start it with "npm run dev" in ANOTHER terminal, then run this again.')
  console.log(String(error))
  process.exit(1)
}

console.log(`\n${total - failed} of ${total} checks passed.`)

if (failed > 0) {
  console.log('Some checks failed. Copy the FAIL lines and send them to me.')
  process.exit(1)
}

console.log('Everything works.')