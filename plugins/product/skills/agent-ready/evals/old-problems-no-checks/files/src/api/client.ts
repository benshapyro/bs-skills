export async function fetchSlots(clinicId: string) {
  const res = await fetch('/api/slots?clinic=' + clinicId)
  return res.json()
}
