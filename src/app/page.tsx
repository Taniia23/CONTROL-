'use client'

import { signOut, useSession } from 'next-auth/react'
import Link from 'next/link'
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
import { useEffect, useState } from 'react'

export default function Home() {
  const { data: session } = useSession()
  const [darkMode, setDarkMode] = useState(false)
  const [greeting, setGreeting] = useState('')
  const [weather, setWeather] = useState<string | null>(null)

  // Cargar tema guardado
  useEffect(() => {
    const storedTheme = localStorage.getItem('theme')
    if (storedTheme === 'dark') setDarkMode(true)
  }, [])

  // Cambiar tema y guardar
  const toggleTheme = () => {
    const newTheme = !darkMode
    setDarkMode(newTheme)
    localStorage.setItem('theme', newTheme ? 'dark' : 'light')
  }

  // Saludo según hora
  useEffect(() => {
    const hour = new Date().getHours()
    if (hour < 12) setGreeting('¡Buenos días')
    else if (hour < 18) setGreeting('¡Buenas tardes')
    else setGreeting('¡Buenas noches')
  }, [])

  // Obtener fecha, hora, mes y semana
  useEffect(() => {
    const updateInfo = () => {
      const now = new Date()

      const dia = now.toLocaleDateString('es-ES', { weekday: 'long' })
      const hora = now.toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false, // Formato 24 horas (militar)
      })
      const mes = now.toLocaleDateString('es-ES', { month: 'long' })

      const getWeekNumber = (date: Date) => {
        const tempDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
        const dayNum = tempDate.getUTCDay() || 7
        tempDate.setUTCDate(tempDate.getUTCDate() + 4 - dayNum)
        const yearStart = new Date(Date.UTC(tempDate.getUTCFullYear(), 0, 1))
        return Math.ceil(((tempDate.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
      }

      const semana = getWeekNumber(now)

      setWeather(`🕒 ${dia}, ${hora} | 📅 ${mes} | 🗓️ Semana ${semana}`)
    }

    updateInfo()
    const interval = setInterval(updateInfo, 60000)
    return () => clearInterval(interval)
  }, [])

  const handleSignOut = () => {
    signOut({ redirect: true, callbackUrl: '/login' })
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 dark:text-white transition-colors">
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold">Control horómetro</h1>

            <div className="flex items-center gap-4 text-sm">
              <span>{weather || '🕒 Obteniendo información...'}</span>

              <button
                onClick={toggleTheme}
                className="px-3 py-1 rounded border dark:border-white border-gray-700"
              >
                {darkMode ? '🌚 Modo Oscuro' : '🌞 Modo Claro'}
              </button>

              <button
                onClick={handleSignOut}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md"
              >
                Cerrar Sesión
              </button>
            </div>
          </div>
        </header>

        {/* Main */}
        <main className="max-w-7xl mx-auto px-4 py-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 flex flex-col items-center relative">
            <div className="absolute top-2 right-4 text-sm text-yellow-600 dark:text-yellow-300">
              💡 Recuerda revisar los equipos inactivos
            </div>

            {session?.user && (
              <h2 className="text-4xl font-extrabold text-center mb-4">
                {greeting}, {session.user.name || session.user.username}!
              </h2>
            )}

            <p className="text-gray-600 dark:text-gray-300 text-lg mb-6 text-center">
              Sistema de gestión y monitoreo de horas de operación
            </p>

            <Link
=======
import { useRouter } from 'next/navigation'

export default function Home() {
  const router = useRouter()
  const { data: session, status } = useSession();

=======
import { useRouter } from 'next/navigation'

export default function Home() {
  const router = useRouter()
  const { data: session, status } = useSession();

>>>>>>> Stashed changes
=======
import { useRouter } from 'next/navigation'

export default function Home() {
  const router = useRouter()
  const { data: session, status } = useSession();

>>>>>>> Stashed changes
=======
import { useRouter } from 'next/navigation'

export default function Home() {
  const router = useRouter()
  const { data: session, status } = useSession();

>>>>>>> Stashed changes
  const handleSignOut = async () => {
    try {
      await signOut({ redirect: true, callbackUrl: '/login' })
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Control Horómetro</h1>
          </div>
          <button
            onClick={handleSignOut}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md"
          >
            Cerrar Sesión
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-md p-6 flex flex-col items-center">

          {/* Saludo GRANDE, centrado, negro */}
          {session?.user && (
            <h2 className="text-5xl font-extrabold text-black text-center mb-6">
              ¡Bienvenido, {session.user.name || session.user.username}!
            </h2>
          )}

          <div className="text-center mb-8">
            <p className="text-gray-600 text-lg">
              Sistema de gestión y monitoreo de horas de operación
            </p>
          </div>

          <div className="flex justify-center">
            <Link 
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
              href="/equipos"
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-md text-lg font-semibold"
            >
              Acceder a Equipos
            </Link>
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream
<<<<<<< Updated upstream

            {/* Sección de resumen eliminada según petición */}
          </div>
        </main>
      </div>
=======
          </div>
        </div>
      </main>
>>>>>>> Stashed changes
=======
          </div>
        </div>
      </main>
>>>>>>> Stashed changes
=======
          </div>
        </div>
      </main>
>>>>>>> Stashed changes
=======
          </div>
        </div>
      </main>
>>>>>>> Stashed changes
    </div>
  )
}
