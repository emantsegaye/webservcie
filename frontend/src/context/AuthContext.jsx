import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

function loadUser() {
  try {
    const raw = localStorage.getItem('authUser')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadUser)

  function login(userData) {
    localStorage.setItem('authUser', JSON.stringify(userData))
    localStorage.setItem('isAuthenticated', 'true')
    setUser(userData)
  }

  function logout() {
    localStorage.removeItem('authUser')
    localStorage.removeItem('isAuthenticated')
    setUser(null)
  }

  // Returns true if user has the given permission key
  function hasPermission(permission) {
    if (!user) return false
    return user.permissions?.includes(permission) ?? false
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, hasPermission }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
