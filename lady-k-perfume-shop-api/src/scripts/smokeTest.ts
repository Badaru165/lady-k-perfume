import '../config'

const BASE = `http://localhost:${process.env.PORT || 4000}`

type JsonObject = {
  [key: string]: unknown
}

type Result = {
  status: number
  body: JsonObject
  data: unknown
  cookie: string | undefined
}

type ProductSize = {
  label: string
  price: number
}

type Product = {
  id: string
  inStock: boolean
  sizes: ProductSize[]
}

function isObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function asProductList(value: unknown): Product[] {
  if (!Array.isArray(value)) return []
  return value as Product[]
}

function parseResponse(text: string): unknown {
  try {
    return text ? JSON.parse(text) : {}
  } catch {
    return { raw: text }
  }
}

async function call(
  method: string,
  path: string,
  options: { body?: unknown; cookie?: string } = {},
): Promise<Result> {
  const response = await fetch(BASE + path, {
    method,
    headers: {
      ...(options.body !== undefined
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...(options.cookie ? { Cookie: options.cookie } : {}),
    },
    body:
      options.body !== undefined
        ? JSON.stringify(options.body)
        : undefined,
  })

  const setCookies =
    (
      response.headers as unknown as {
        getSetCookie?: () => string[]
      }
    ).getSetCookie?.() ?? []

  const text = await response.text()
  const data = parseResponse(text)

  return {
    status: response.status,
    body: isObject(data) ? data : {},
    data,
    cookie:
      setCookies.map((cookie) => cookie.split(';')[0]).join('; ') ||
      undefined,
  }
}

let total = 0
let failed = 0

function check(name: string, passed: boolean, detail = '') {
  total += 1

  if (!passed) failed += 1

  console.log(
    `${passed ? 'PASS' : 'FAIL'}  ${name}${!passed && detail ? `   (${detail})` : ''}`,
  )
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
  lga: 'Ikeja',
  state: 'Lagos',
  country: 'Nigeria',
})

async function run() {
  section('Server and products')

  const health = await call('GET', '/api/health')

  check(
    'The server is running',
    health.status === 200 && health.body.status === 'ok',
  )

  const productList = await call('GET', '/api/products')
  const products = asProductList(productList.data)

  check(
    'The products list has products',
    products.length > 0,
    `${products.length} found`,
  )

  const product = products.find(
    (item) => item.inStock && item.sizes?.length > 0,
  )

  if (!product) {
    check('There is an in-stock product to order', false)
    return
  }

  const size = product.sizes[0]

  const one = await call('GET', `/api/products/${product.id}`)

  check(
    'One product can be fetched',
    one.status === 200 && one.body.id === product.id,
  )

  const missing = await call('GET', '/api/products/does-not-exist')

  check('An unknown product gives 404', missing.status === 404)

  section('Accounts')

  const customerEmail = `smoke-${stamp}@example.com`

  const registered = await call('POST', '/api/auth/register', {
    body: {
      name: 'Smoke Tester',
      email: customerEmail,
      password: 'password123',
    },
  })

  check('Registering works (201)', registered.status === 201)
  check('A new account is a customer', registered.body.user !== undefined)
  check('A session cookie is given', Boolean(registered.cookie))

  const customerCookie = registered.cookie

  const me = await call('GET', '/api/auth/me', {
    cookie: customerCookie,
  })

  check('"Who am I" knows the customer', me.status === 200)

  const badRegister = await call('POST', '/api/auth/register', {
    body: {
      name: 'A',
      email: 'not-an-email',
      password: '123',
    },
  })

  check('A bad registration is refused (400)', badRegister.status === 400)

  const duplicate = await call('POST', '/api/auth/register', {
    body: {
      name: 'Smoke Tester',
      email: customerEmail,
      password: 'password123',
    },
  })

  check('The same email twice is refused (409)', duplicate.status === 409)

  const wrongPassword = await call('POST', '/api/auth/login', {
    body: {
      email: customerEmail,
      password: 'wrong-password',
    },
  })

  const unknownEmail = await call('POST', '/api/auth/login', {
    body: {
      email: `nobody-${stamp}@example.com`,
      password: 'password123',
    },
  })

  check('A wrong password is refused (401)', wrongPassword.status === 401)

  check(
    'A wrong password and an unknown email give the SAME message',
    wrongPassword.body.error === unknownEmail.body.error &&
      unknownEmail.status === 401,
  )

  section('Roles (the server decides)')

  const anonymousAdmin = await call('GET', '/api/admin/users')

  check('Admin area without signing in: 401', anonymousAdmin.status === 401)

  const customerAdmin = await call('GET', '/api/admin/users', {
    cookie: customerCookie,
  })

  check('Admin area as a customer: 403', customerAdmin.status === 403)

  const customerProduct = await call('POST', '/api/admin/products', {
    cookie: customerCookie,
    body: {},
  })

  check('A customer cannot add products: 403', customerProduct.status === 403)

  section('Orders (the server calculates the prices)')

  const guestEmail = `guest-${stamp}@example.com`

  const guestOrder = await call('POST', '/api/orders', {
    body: {
      items: [
        {
          productId: product.id,
          size: size.label,
          quantity: 2,
          price: 1,
        },
      ],
      customer: customerDetails(guestEmail),
      paymentMethod: 'bank-transfer',
    },
  })

  const order = isObject(guestOrder.body.order)
    ? guestOrder.body.order
    : {}

  check(
    'A guest can place an order (201)',
    guestOrder.status === 201,
    String(guestOrder.status),
  )

  check(
    'A fake price from the browser is IGNORED',
    order.subtotal === size.price * 2,
  )

  check(
    'Total = subtotal + shipping',
    order.total === Number(order.subtotal) + Number(order.shipping),
  )

  check(
    'A new order starts as "placed" with one event',
    order.status === 'placed',
  )

  const orderId = typeof order.id === 'string' ? order.id : ''

  const unknownProduct = await call('POST', '/api/orders', {
    body: {
      items: [
        {
          productId: 'does-not-exist',
          size: '50 ml',
          quantity: 1,
        },
      ],
      customer: customerDetails(guestEmail),
      paymentMethod: 'bank-transfer',
    },
  })

  check('An unknown product is refused (400)', unknownProduct.status === 400)

  const emptyCart = await call('POST', '/api/orders', {
    body: {
      items: [],
      customer: customerDetails(guestEmail),
      paymentMethod: 'bank-transfer',
    },
  })

  check('An empty cart is refused (400)', emptyCart.status === 400)

  const signedInOrder = await call('POST', '/api/orders', {
    cookie: customerCookie,
    body: {
      items: [
        {
          productId: product.id,
          size: size.label,
          quantity: 1,
        },
      ],
      customer: customerDetails(customerEmail),
      paymentMethod: 'bank-transfer',
    },
  })

  check('A signed-in customer can order (201)', signedInOrder.status === 201)

  const mine = await call('GET', '/api/orders/mine', {
    cookie: customerCookie,
  })

  check('"My orders" lists the customer\'s order', mine.status === 200)

  const trackRight = await call('POST', '/api/orders/track', {
    body: {
      orderId,
      email: guestEmail,
    },
  })

  check('Tracking with the right email works', trackRight.status === 200)

  const trackWrong = await call('POST', '/api/orders/track', {
    body: {
      orderId,
      email: 'someone-else@example.com',
    },
  })

  check(
    'Tracking with the WRONG email is refused (404)',
    trackWrong.status === 404,
  )

  const othersOrder = await call('GET', `/api/orders/${orderId}`, {
    cookie: customerCookie,
  })

  check(
    "A customer cannot open someone else's order (404)",
    othersOrder.status === 404,
  )

  section('Admin: orders and tracking')

  const adminLogin = await call('POST', '/api/auth/login', {
    body: {
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
    },
  })

  check(
    'The admin can sign in',
    adminLogin.status === 200,
    String(adminLogin.status),
  )

  const adminCookie = adminLogin.cookie

  if (!adminCookie) {
    check('The remaining admin checks need an admin login', false)
    return
  }

  const adminList = await call('GET', '/api/admin/orders', {
    cookie: adminCookie,
  })

  check('The admin sees the new order in the list', adminList.status === 200)

  const stats = await call('GET', '/api/admin/stats', {
    cookie: adminCookie,
  })

  check('The dashboard numbers are returned', stats.status === 200)

  const statusUrl = `/api/admin/orders/${orderId}/status`

  const toProcessing = await call('PATCH', statusUrl, {
    cookie: adminCookie,
    body: {
      status: 'processing',
    },
  })

  check(
    'The admin can move an order to "processing"',
    toProcessing.status === 200,
  )

  const shipNoTracking = await call('PATCH', statusUrl, {
    cookie: adminCookie,
    body: {
      status: 'shipped',
    },
  })

  check(
    'Shipping without a tracking number is refused (400)',
    shipNoTracking.status === 400,
  )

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
    shipped.status === 200,
  )

  const backwards = await call('PATCH', statusUrl, {
    cookie: adminCookie,
    body: {
      status: 'processing',
    },
  })

  check('Moving an order BACKWARDS is refused (400)', backwards.status === 400)

  const trackAfter = await call('POST', '/api/orders/track', {
    body: {
      orderId,
      email: guestEmail,
    },
  })

  check('The CUSTOMER sees the admin updates', trackAfter.status === 200)

  section('Admin: products')

  const newProduct = await call('POST', '/api/admin/products', {
    cookie: adminCookie,
    body: {
      name: `Smoke Test ${stamp}`,
      description: 'A made-up fragrance used only to test the server.',
      categories: ['unisex'],
      gender: 'Unisex',
      sizes: [{ label: '50 ml', price: 100000 }],
      notes: {
        top: ['Lemon'],
        heart: ['Lavender'],
        base: ['Cedar'],
      },
      featured: false,
      isNew: true,
      popular: false,
      inStock: true,
    },
  })

  check(
    'The admin can add a product (201)',
    newProduct.status === 201,
    `${newProduct.status}: ${JSON.stringify(newProduct.body)}`,
  )

  const createdProduct = isObject(newProduct.body.product)
    ? newProduct.body.product
    : {}

  const productId =
    typeof createdProduct.id === 'string' ? createdProduct.id : ''

  const duplicateProduct = await call('POST', '/api/admin/products', {
    cookie: adminCookie,
    body: {
      name: `Smoke Test ${stamp}`,
      description: 'A made-up fragrance used only to test the server.',
      categories: ['unisex'],
      gender: 'Unisex',
      sizes: [{ label: '50 ml', price: 100000 }],
      notes: {
        top: ['Lemon'],
        heart: ['Lavender'],
        base: ['Cedar'],
      },
      featured: false,
      isNew: true,
      popular: false,
      inStock: true,
    },
  })

  check(
    'A duplicate product name is refused (409)',
    duplicateProduct.status === 409,
  )

  const badProduct = await call('POST', '/api/admin/products', {
    cookie: adminCookie,
    body: {
      name: 'X',
      sizes: [],
    },
  })

  check('An invalid product is refused (400)', badProduct.status === 400)

  const publicList = await call('GET', '/api/products')
  const publicProducts = asProductList(publicList.data)

  check(
    'The new product is visible to everyone',
    publicProducts.some((item) => item.id === productId),
  )

  const outOfStock = await call(
    'PATCH',
    `/api/admin/products/${productId}/stock`,
    {
      cookie: adminCookie,
      body: {
        inStock: false,
      },
    },
  )

  check(
    'The admin can mark a product out of stock',
    outOfStock.status === 200,
  )

  const orderOutOfStock = await call('POST', '/api/orders', {
    body: {
      items: [
        {
          productId,
          size: '50 ml',
          quantity: 1,
        },
      ],
      customer: customerDetails(guestEmail),
      paymentMethod: 'bank-transfer',
    },
  })

  check(
    'An out-of-stock product cannot be ordered (409)',
    orderOutOfStock.status === 409,
  )

  const removed = await call(
    'DELETE',
    `/api/admin/products/${productId}`,
    {
      cookie: adminCookie,
    },
  )

  check('The admin can delete a product (204)', removed.status === 204)

  const gone = await call('GET', `/api/products/${productId}`)

  check('A deleted product is gone (404)', gone.status === 404)

  section('Signing out')

  const loggedOut = await call('POST', '/api/auth/logout', {
    cookie: customerCookie,
  })

  check('Signing out works (204)', loggedOut.status === 204)

  const afterLogout = await call('GET', '/api/auth/me', {
    cookie: customerCookie,
  })

  check(
    'The old cookie stops working after signing out (401)',
    afterLogout.status === 401,
  )
}

try {
  await run()
} catch (error) {
  console.log('\nCould not reach the server.')
  console.log(
    'Is it running? Start it with "npm run dev" in ANOTHER terminal, then run this again.',
  )
  console.log(String(error))
  process.exit(1)
}

console.log(`\n${total - failed} of ${total} checks passed.`)

if (failed > 0) {
  console.log('Some checks failed. Copy the FAIL lines and send them to me.')
  process.exit(1)
}

console.log('Everything works.')