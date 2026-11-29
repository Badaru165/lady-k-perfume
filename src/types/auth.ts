export type Role = 'customer' | 'admin'

// What the site knows about a signed-in person. The role comes from the server.
export type User = {
  id: string
  name: string
  email: string
  role: Role
}