// What the site knows about a signed-in person.
// The password is never part of this.
export type User = {
  id: string
  name: string
  email: string
}