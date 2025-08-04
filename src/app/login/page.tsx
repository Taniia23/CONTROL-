
'use client'

  "use client";

import { useState, useEffect } from 'react'
import { useSession, signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Loader2, LogIn, Sun, Moon } from 'lucide-react'
import Image from 'next/image'


/**
 * Hook interno simple para detectar pantallas anchas (puedes extraerlo si lo reutilizas)
 */
function useIsWideScreen(threshold = 1600) {
  const [isWide, setIsWide] = useState(false)
  useEffect(() => {
    const check = () => setIsWide(window.innerWidth >= threshold)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [threshold])
  return isWide
}
  function LoginFormContent() {


"use client";

import { useState, useEffect } from "react";
import { useSession, signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Loader2, LogIn } from "lucide-react";

function LoginFormContent() {

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [locked, setLocked] = useState(false);
    const [timer, setTimer] = useState(30);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [progress, setProgress] = useState(0);

    const [darkMode, setDarkMode] = useState(false);
    const [mounted, setMounted] = useState(false); // <- Previene el error de hidratación


function LoginFormContent() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [locked, setLocked] = useState(false)
  const [timer, setTimer] = useState(30)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [progress, setProgress] = useState(0)
  const [darkMode, setDarkMode] = useState(false)
  const [mounted, setMounted] = useState(false) // evita hidración

  const isWide = useIsWideScreen(1600) // para ajustes si quieres más tarde
  const { data: session, status } = useSession({ required: false })
  const router = useRouter()

  // Hidratación
  useEffect(() => {
    setMounted(true)
    // Preserva preferencia localStorage si quieres
    const savedDark = localStorage.getItem('darkMode')
    if (savedDark === 'true') setDarkMode(true)
  }, [])

  // Guarda preferencia
  useEffect(() => {
    localStorage.setItem('darkMode', darkMode ? 'true' : 'false')
  }, [darkMode])

  // Auto redirect si ya autenticado
  useEffect(() => {
    if (status === 'authenticated' && session?.user) {
      localStorage.clear()
      localStorage.setItem('userId', session.user.email ?? '')
      localStorage.setItem('userName', session.user.name ?? '')
      localStorage.setItem('Datos: ', 'user')
      router.replace('/')
    }
  }, [status, session, router])

  // Atajo Shift+A
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && e.key.toLowerCase() === 'a') {
        console.log('🔑 Acceso rápido a administrador detectado')
        signIn('credentials', {
          redirect: false,
          username: 'admin',
          password: 'admin123'
        }).then((result) => {
          if (result?.error) {
            setError('No se pudo iniciar sesión como administrador')
          }
        })
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Lockout countdown
  useEffect(() => {
    if (locked && timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1)
      }, 1000)
      return () => clearInterval(interval)
    }
    if (timer === 0) {
      setLocked(false)
      localStorage.removeItem('loginAttempts')
      localStorage.removeItem('loginLockoutStart')
    }
  }, [locked, timer])

  // Rehidratar lockout si vino de antes
  useEffect(() => {
    const lockoutStart = localStorage.getItem('loginLockoutStart')
    if (lockoutStart) {
      const elapsed = Math.floor((Date.now() - parseInt(lockoutStart, 10)) / 1000)
      if (elapsed < 30) {
        setLocked(true)
        setTimer(30 - elapsed)
      } else {
        localStorage.removeItem('loginAttempts')
        localStorage.removeItem('loginLockoutStart')
      }
    }
  }, [])

  // Barra de progreso
  useEffect(() => {
    if (isSubmitting) {
      const interval = setInterval(() => {
        setProgress((prev) => (prev >= 100 ? 0 : prev + 10))
      }, 200)
      return () => clearInterval(interval)
    } else {
      setProgress(0)
    }
  }, [isSubmitting])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (locked) return

    setError('')
    setIsSubmitting(true)

    try {
      const result = await signIn('credentials', {
        redirect: false,
        username,
        password
      })

      if (result?.error) {
        const prev = parseInt(localStorage.getItem('loginAttempts') || '0', 10) + 1
        localStorage.setItem('loginAttempts', String(prev))

        if (prev >= 5) {
          const now = Date.now()
          localStorage.setItem('loginLockoutStart', String(now))
          setLocked(true)
          setTimer(30) // 30 segundos de bloqueo
        } else {
          setError(result.error)
        }
      }
    } catch (err) {
      setError('Error al intentar iniciar sesión')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!mounted) return null

  return (
    <div className={`${darkMode ? 'dark' : ''}`}>
      {/* Nota: el <meta name="viewport"> debe estar en head (app/head.tsx o _document.tsx) */}
      {isSubmitting && (
        <div
          className="fixed top-0 left-0 h-1 bg-orange-400 z-50 transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      )}

      <div
        className={`flex justify-center items-center min-h-screen p-4 bg-[#FFF4E5] dark:bg-gray-900 transition-colors ${
          isWide ? '' : 'text-base'
        }`}
      >
        <div
          className="p-6 sm:p-8 md:p-10 rounded-3xl shadow-2xl w-full max-w-md border-t-8 border-orange-500
                      bg-[#FDF7F0] dark:bg-gray-800 transition-colors"
        >
          <div className="flex items-start justify-between mb-4 flex-col sm:flex-row gap-4">
            <div className="flex flex-col items-center mb-2">
              <Image
                src="/uploads/logo.jpg"
                alt="Logo"
                width={400}
                height={150}
                className="object-contain mb-4 w-40 h-auto"
                priority
              />
              <h2 className="text-2xl sm:text-3xl font-extrabold text-orange-700 dark:text-orange-400 text-center">
                Control horómetro
              </h2>
            </div>
            <button
              onClick={() => setDarkMode((prev) => !prev)}
              className="text-orange-600 dark:text-orange-300 self-start"
              title="Cambiar modo"
              aria-label="Toggle modo oscuro"
            >
              {darkMode ? <Sun size={24} /> : <Moon size={24} />}
            </button>
          </div>

          {error && !locked && (
            <p className="text-red-600 text-sm text-center bg-red-100 dark:bg-red-900 dark:text-red-300 p-2 rounded-md mb-4">
              {error}
            </p>
          )}
          {locked && (
            <p className="text-yellow-800 text-sm text-center bg-yellow-100 dark:bg-yellow-900 dark:text-yellow-300 p-2 rounded-md mb-4">
              Demasiados intentos. Intenta de nuevo en {timer}s
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              placeholder="Nombre de usuario"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-400 shadow-sm"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              disabled={locked || isSubmitting}
              autoComplete="username"
            />
            <input
              type="password"
              placeholder="Contraseña"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-400 shadow-sm"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={locked || isSubmitting}
              autoComplete="current-password"
            />
            <button
              type="submit"
              disabled={locked || isSubmitting}
              className={`w-full flex justify-center items-center gap-2 font-bold py-3 rounded-lg shadow-md transform active:translate-y-1 active:shadow-sm transition-all
                  ${
                    locked
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-orange-600 hover:bg-orange-700 text-white'
                  }`}
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="animate-spin text-white text-xl" />
                  <span>Procesando...</span>
                </div>
              ) : locked ? (
                `Intentar de nuevo en ${timer}s`
              ) : (
                <>
                  <LogIn className="text-white" />
                  <span>Iniciar Sesión</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}


  export default function LoginPage() {
    return <LoginFormContent />;
  }


    const { data: session, status } = useSession({ required: false });
    const router = useRouter();

    useEffect(() => {
        if (status === "authenticated" && session?.user) {
            localStorage.clear();
            localStorage.setItem("userId", session.user.email ?? "");
            localStorage.setItem("userName", session.user.name ?? "");
            localStorage.setItem("Datos: ", "user");
            router.replace("/");
        }
    }, [status, session, router]);

    // Effect to manage the lock timer
    useEffect(() => {
        if (locked && timer > 0) {
            const interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);

            return () => clearInterval(interval);
        }

        if (timer === 0) {
            setLocked(false);
            localStorage.removeItem("loginAttempts");
            localStorage.removeItem("loginLockoutStart");
        }
    }, [locked, timer]);

    // Effect to check lock status on load
    useEffect(() => {
        const lockoutStart = localStorage.getItem("loginLockoutStart");
        if (lockoutStart) {
            const elapsed = Math.floor((Date.now() - parseInt(lockoutStart, 10)) / 1000);
            if (elapsed < 30) {
                setLocked(true);
                setTimer(30 - elapsed);
            } else {
                localStorage.removeItem("loginAttempts");
                localStorage.removeItem("loginLockoutStart");
            }
        }
    }, []);

    // Effect for the progress bar animation
    useEffect(() => {
        if (isSubmitting) {
            const interval = setInterval(() => {
                setProgress((prev) => (prev >= 100 ? 0 : prev + 10));
            }, 200);
            return () => clearInterval(interval);
        } else {
            setProgress(0);
        }
    }, [isSubmitting]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (locked) return;

        setError("");
        setIsSubmitting(true);

        try {
            const result = await signIn("credentials", {
                redirect: false,
                username,
                password,
            });

            if (result?.error) {
                const prev = parseInt(localStorage.getItem("loginAttempts") || "0", 10) + 1;
                localStorage.setItem("loginAttempts", String(prev));

                if (prev >= 5) {
                    const now = Date.now();
                    localStorage.setItem("loginLockoutStart", String(now));
                    setLocked(true);
                    setTimer(30);
                } else {
                    setError(result.error);
                }
            }
        } catch (error) {
            setError("Error al intentar iniciar sesión");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="relative">
            {isSubmitting && (
                <div
                    className="fixed top-0 left-0 h-1 bg-green-400 z-50 transition-all duration-300"
                    style={{ width: `${progress}%` }}
                />
            )}

            <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-purple-500 to-indigo-500 p-4">
                <div className="bg-white p-6 sm:p-8 md:p-10 rounded-3xl shadow-2xl w-full max-w-md border-t-8 border-green-500">
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-center mb-4 text-green-700">
                        Control de Horómetro
                    </h2>

                    {error && !locked && (
                        <p className="text-red-600 text-sm text-center bg-red-100 p-2 rounded-md mb-4">
                            {error}
                        </p>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <input
                            type="text"
                            placeholder="Nombre de usuario"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-400 shadow-sm"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            disabled={locked || isSubmitting}
                        />
                        <input
                            type="password"
                            placeholder="Contraseña"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-400 shadow-sm"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            disabled={locked || isSubmitting}
                        />
                        <button
                            type="submit"
                            disabled={locked || isSubmitting}
                            className={`w-full flex justify-center items-center gap-2 font-bold py-3 rounded-lg shadow-md transform active:translate-y-1 active:shadow-sm transition-all
                                ${locked
                                    ? "bg-gray-400 cursor-not-allowed"
                                    : "bg-green-600 hover:bg-green-700 text-white"
                                }`}
                        >
                            {isSubmitting ? (
                                <div className="flex items-center justify-center gap-2">
                                    <Loader2 className="animate-spin text-white text-xl" />
                                    <span>Procesando...</span>
                                </div>
                            ) : locked ? (
                                `Intentar de nuevo en ${timer}s`
                            ) : (
                                <>
                                    <LogIn className="text-white" />
                                    <span>Iniciar Sesión</span>
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
