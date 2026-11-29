// What the rest of the server knows about a signed-in person.
// The password hash is never part of this.
export type Role = 'customer' | 'admin'

export type AuthUser = {
  id: string
  name: string
  email: string
  role: Role
}