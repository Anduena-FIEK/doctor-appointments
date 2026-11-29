import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const dayNames = ['E diel', 'E hënë', 'E martë', 'E mërkurë', 'E enjte', 'E premte', 'E shtunë']
const dayShort = ['Di', 'Hë', 'Ma', 'Më', 'En', 'Pr', 'Sh']
const dayOrder = [1, 2, 3, 4, 5, 6, 0]

function initials(name) {
  return name
    .replace(/^Dr\.?\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

function mapsUrl(doctor) {
  const query = encodeURIComponent(`${doctor.location}, ${doctor.city}, Kosovo`)
  return `https://www.google.com/maps/search/?api=1&query=${query}`
}

function Doctors() {
  const navigate = useNavigate()
  const [doctors, setDoctors] = useState([])
  const [search, setSearch] = useState('')
  const [specialty, setSpecialty] = useState('')
  const [city, setCity] = useState('')
  const [day, setDay] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = sessionStorage.getItem('token')

    fetch('http://localhost:5000/api/doctors', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (res.status === 401) {
          sessionStorage.clear()
          navigate('/')
          return null
        }
        const data = await res.json()
        if (!res.ok) throw new Error(data.message)
        return data
      })
      .then((data) => {
        if (data) setDoctors(data)
      })
      .catch(() => setError('Nuk u arrit të ngarkohen doktorët.'))
      .finally(() => setLoading(false))
  }, [navigate])

  const specialties = useMemo(
    () => [...new Set(doctors.map((d) => d.specialty))].sort(),
    [doctors]
  )
  const cities = useMemo(() => [...new Set(doctors.map((d) => d.city))].sort(), [doctors])

  const filtered = doctors.filter((d) => {
    if (search && !d.name.toLowerCase().includes(search.trim().toLowerCase())) return false
    if (specialty && d.specialty !== specialty) return false
    if (city && d.city !== city) return false
    if (day !== '' && !d.workDays.includes(Number(day))) return false
    return true
  })

  const clearFilters = () => {
    setSearch('')
    setSpecialty('')
    setCity('')
    setDay('')
  }

  const hasFilters = search || specialty || city || day !== ''

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-blue-50 p-8">
      <h1 className="text-3xl font-bold text-blue-700 mb-4">Doktorët</h1>

      <div className="grid gap-3 md:grid-cols-4 mb-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Kërko sipas emrit"
          className="border rounded-lg p-2 bg-white"
        />
        <select
          value={specialty}
          onChange={(e) => setSpecialty(e.target.value)}
          className="border rounded-lg p-2 bg-white"
        >
          <option value="">Të gjitha specialitetet</option>
          {specialties.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="border rounded-lg p-2 bg-white"
        >
          <option value="">Të gjitha qytetet</option>
          {cities.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={day}
          onChange={(e) => setDay(e.target.value)}
          className="border rounded-lg p-2 bg-white"
        >
          <option value="">Të gjitha ditët</option>
          {dayNames.map((name, index) => (
            <option key={name} value={index}>{name}</option>
          ))}
        </select>
      </div>

      <div className="mb-6 text-sm text-gray-600 flex items-center gap-4">
        <span>{filtered.length} doktorë</span>
        {hasFilters && (
          <button onClick={clearFilters} className="text-blue-700 hover:underline">
            Pastro filtrat
          </button>
        )}
      </div>

      {loading && <p className="text-gray-600">Duke ngarkuar...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && filtered.length === 0 && (
        <p className="text-gray-600">Asnjë doktor nuk përputhet me filtrat.</p>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {filtered.map((doctor) => (
          <div key={doctor._id} className="bg-white p-5 rounded-xl shadow">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-blue-700 text-white flex items-center justify-center font-semibold">
                {initials(doctor.name)}
              </div>
              <div>
                <h2 className="text-lg font-semibold leading-tight">{doctor.name}</h2>
                <p className="text-gray-600 text-sm">{doctor.specialty}</p>
              </div>
            </div>

            <a
              href={mapsUrl(doctor)}
              target="_blank"
              rel="noreferrer"
              className="block text-sm text-blue-700 hover:underline mt-3"
            >
              {doctor.location}, {doctor.city}
            </a>

            <div className="flex gap-1 mt-3">
              {dayOrder.map((d) => (
                <span
                  key={d}
                  className={`w-8 h-8 text-xs rounded-full flex items-center justify-center ${
                    doctor.workDays.includes(d)
                      ? 'bg-blue-700 text-white font-medium'
                      : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  {dayShort[d]}
                </span>
              ))}
            </div>

            <p className="text-sm text-gray-500 mt-2">
              Orari: {doctor.startTime} - {doctor.endTime}
            </p>

            <button
              onClick={() => navigate(`/book/${doctor._id}`)}
              className="mt-4 bg-blue-700 text-white rounded-lg px-4 py-2 hover:bg-blue-800"
            >
              Cakto termin
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Doctors