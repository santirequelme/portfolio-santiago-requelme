// A fictional night at a fictional hotel. Nothing here comes from a real one.

export type HotelId = "harbour" | "linden" | "station" | "alder"
export type Place = "here" | HotelId

export interface Hotel {
  id: HotelId
  name: string
  minutes: number
  travel: "walk" | "taxi"
  free: number
  price: number
  taxi: number
  stepFree: boolean
  /** Largest party one room takes. */
  sleeps: number
}

export interface Guest {
  id: string
  name: string
  /** Fits on a key tag. */
  short: string
  adults: number
  kids: number
  nights: number
  arrives: string
  tier?: "Silver" | "Gold"
  stepFree?: boolean
  /** Bookings that share a value travel together. */
  group?: string
  occasion?: string
  earlyFlight?: boolean
}

export const HOTEL_NAME = "The Marlow"
export const ROOMS_LEFT = 4

export const HOTELS: Hotel[] = [
  { id: "harbour", name: "Harbour House", minutes: 6, travel: "walk", free: 3, price: 129, taxi: 0, stepFree: false, sleeps: 2 },
  { id: "linden", name: "The Linden", minutes: 9, travel: "taxi", free: 2, price: 148, taxi: 14, stepFree: true, sleeps: 4 },
  { id: "station", name: "Station Rooms", minutes: 14, travel: "taxi", free: 4, price: 96, taxi: 18, stepFree: false, sleeps: 2 },
  { id: "alder", name: "Alder & Bay", minutes: 24, travel: "taxi", free: 3, price: 118, taxi: 32, stepFree: true, sleeps: 4 },
]

export const GUESTS: Guest[] = [
  { id: "raman", name: "Priya Raman", short: "Raman", adults: 1, kids: 0, nights: 1, arrives: "23:05", earlyFlight: true },
  { id: "okafor", name: "Okafor family", short: "Okafor", adults: 2, kids: 2, nights: 3, arrives: "23:15" },
  { id: "vidal", name: "Tomás Vidal", short: "Vidal", adults: 1, kids: 0, nights: 1, arrives: "23:30", tier: "Gold" },
  { id: "lindqvist", name: "Grace Lindqvist", short: "Lindqvist", adults: 2, kids: 0, nights: 2, arrives: "23:00", stepFree: true },
  { id: "cho", name: "Daniel Cho", short: "Cho", adults: 1, kids: 0, nights: 1, arrives: "00:10", group: "colleagues" },
  { id: "kowalski", name: "Marta Kowalski", short: "Kowalski", adults: 1, kids: 0, nights: 1, arrives: "00:10", group: "colleagues" },
  { id: "martin", name: "Hugo and Elise Martin", short: "Martin", adults: 2, kids: 0, nights: 2, arrives: "23:20", occasion: "Anniversary" },
  { id: "haddad", name: "Samir Haddad", short: "Haddad", adults: 1, kids: 0, nights: 4, arrives: "23:45", tier: "Silver" },
  { id: "ogden", name: "Beth Ogden", short: "Ogden", adults: 1, kids: 0, nights: 1, arrives: "23:50" },
  { id: "rossi", name: "Rossi family", short: "Rossi", adults: 2, kids: 1, nights: 1, arrives: "23:10" },
]

export const TO_MOVE = GUESTS.length - ROOMS_LEFT
export const hotelById = (id: HotelId) => HOTELS.find((h) => h.id === id)!
export const guestById = (id: string) => GUESTS.find((g) => g.id === id)!
export const placeName = (p: Place) => (p === "here" ? HOTEL_NAME : hotelById(p).name)
