/** Recherche de communes françaises (API publique geo.api.gouv.fr). */
const URL = 'https://geo.api.gouv.fr/communes'
const toCity = (c) => ({
  nom: c.nom,
  dep: c.codeDepartement,
  lat: c.centre.coordinates[1],
  lng: c.centre.coordinates[0],
})

export async function searchCommunes(q, signal) {
  const text = q.trim()
  const params = new URLSearchParams({ fields: 'nom,centre,codeDepartement', boost: 'population', limit: '6' })
  params.set(/^\d{5}$/.test(text) ? 'codePostal' : 'nom', text)
  const res = await fetch(`${URL}?${params}`, { signal })
  if (!res.ok) throw new Error(`communes ${res.status}`)
  return (await res.json()).filter((c) => c.centre).map(toCity)
}

/** Commune la plus proche d'une position. La position est arrondie (~1 km). */
export async function communeAt(lat, lng) {
  const params = new URLSearchParams({ lat: lat.toFixed(2), lon: lng.toFixed(2), fields: 'nom,centre,codeDepartement' })
  const res = await fetch(`${URL}?${params}`)
  if (!res.ok) throw new Error(`communes ${res.status}`)
  const [c] = await res.json()
  return c?.centre ? toCity(c) : null
}
