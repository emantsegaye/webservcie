import { useState, useEffect } from 'react'
import { Save, User, Mail, Lock, Eye, EyeOff, ShieldCheck, KeyRound, UserCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const API = 'https://localhost:8080/api'

export default function Profile() {
  const { user, login } = useAuth()
  const [profile, setProfile] = useState({ name: '', email: '' })
  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' })
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [profileSaved, setProfileSaved] = useState(false)
  const [passSaved, setPassSaved] = useState(false)
  const [passError, setPassError] = useState('')
  const [profileErrors, setProfileErrors] = useState({})
  const [profileLoading, setProfileLoading] = useState(false)
  const [passLoading, setPassLoading] = useState(false)

  useEffect(() => {
    if (user) {
      setProfile({ name: user.name || '', email: user.email || '' })
    }
  }, [user])

  async function handleProfileSave(e) {
    e.preventDefault()
    const errs = {}
    if (!profile.name.trim()) errs.name = 'Name is required'
    if (!profile.email.trim()) errs.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(profile.email)) errs.email = 'Invalid email'
    if (Object.keys(errs).length) { setProfileErrors(errs); return }
    setProfileErrors({})
    setProfileLoading(true)
    try {
      const res = await fetch(`${API}/users/${user.id}/profile`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: profile.name, email: profile.email }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        setProfileErrors({ general: err.message || 'Failed to update profile' })
        return
      }
      // Update stored auth user with new name/email
      login({ ...user, name: profile.name, email: profile.email })
      setProfileSaved(true)
      setTimeout(() => setProfileSaved(false), 2000)
    } catch {
      setProfileErrors({ general: 'Network error. Please try again.' })
    } finally {
      setProfileLoading(false)
    }
  }

  async function handlePasswordSave(e) {
    e.preventDefault()
    setPassError('')
    if (!passwords.current) { setPassError('Current password is required'); return }
    if (!passwords.newPass) { setPassError('New password is required'); return }
    if (passwords.newPass.length < 6) { setPassError('Password must be at least 6 characters'); return }
    if (passwords.newPass !== passwords.confirm) { setPassError('Passwords do not match'); return }
    setPassLoading(true)
    try {
      const res = await fetch(`${API}/users/${user.id}/change-password`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: passwords.current, newPassword: passwords.newPass }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        setPassError(err.message || 'Failed to update password')
        return
      }
      setPasswords({ current: '', newPass: '', confirm: '' })
      setPassSaved(true)
      setTimeout(() => setPassSaved(false), 2000)
    } catch {
      setPassError('Network error. Please try again.')
    } finally {
      setPassLoading(false)
    }
  }

  const ic = (err) =>
    `w-full pl-11 pr-11 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all ${err ? 'border-red-400 bg-red-50' : 'border-gray-200 hover:border-gray-300'}`

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">My Profile</h2>
        <p className="text-sm text-gray-500 mt-0.5">Manage your account information and security settings</p>
      </div>

      {/* Profile Info */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
          <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
            <UserCircle size={16} className="text-indigo-600" />
          </div>
          <div>
            <p className="font-semibold text-gray-800 text-sm">Profile Information</p>
            <p className="text-xs text-gray-400">Update your display name and email address</p>
          </div>
        </div>
        <form onSubmit={handleProfileSave} className="p-6">
          {profileErrors.general && (
            <div className="mb-5 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 flex items-center gap-2">
              <span>⚠</span> {profileErrors.general}
            </div>
          )}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Avatar */}
            <div className="flex flex-col items-center gap-4 py-4">
              <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center">
                <User size={40} className="text-indigo-500" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-gray-800">{profile.name || 'Your Name'}</p>
                <p className="text-sm text-gray-500 mt-0.5">{profile.email || 'your@email.com'}</p>
                <span className="inline-block mt-2 px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-full">
                  {user?.role || 'User'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-emerald-600">
                <ShieldCheck size={14} />
                <span>Account active</span>
              </div>
            </div>

            {/* Fields */}
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name <span className="text-red-500">*</span></label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input value={profile.name}
                    onChange={e => { setProfile(p => ({ ...p, name: e.target.value })); setProfileErrors(er => ({ ...er, name: '' })) }}
                    placeholder="Your full name"
                    className={`w-full pl-10 pr-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all ${profileErrors.name ? 'border-red-400 bg-red-50' : 'border-gray-200 hover:border-gray-300'}`} />
                </div>
                {profileErrors.name && <p className="text-xs text-red-500 mt-1.5">⚠ {profileErrors.name}</p>}
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Email Address <span className="text-red-500">*</span></label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input value={profile.email}
                    onChange={e => { setProfile(p => ({ ...p, email: e.target.value })); setProfileErrors(er => ({ ...er, email: '' })) }}
                    placeholder="your@email.com"
                    className={`w-full pl-10 pr-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all ${profileErrors.email ? 'border-red-400 bg-red-50' : 'border-gray-200 hover:border-gray-300'}`} />
                </div>
                {profileErrors.email && <p className="text-xs text-red-500 mt-1.5">⚠ {profileErrors.email}</p>}
              </div>
              <div className="sm:col-span-2 flex justify-end">
                <button type="submit" disabled={profileLoading}
                  className={`flex items-center gap-2 px-6 py-2.5 text-sm font-medium rounded-xl transition-all shadow-sm disabled:opacity-60 ${profileSaved ? 'bg-emerald-500 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200'}`}>
                  <Save size={15} />{profileLoading ? 'Saving...' : profileSaved ? 'Saved!' : 'Save Profile'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Change Password */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
          <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center">
            <KeyRound size={16} className="text-amber-600" />
          </div>
          <div>
            <p className="font-semibold text-gray-800 text-sm">Change Password</p>
            <p className="text-xs text-gray-400">Keep your account secure with a strong password</p>
          </div>
        </div>
        <form onSubmit={handlePasswordSave} className="p-6">
          {passError && (
            <div className="mb-5 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 flex items-center gap-2">
              <span>⚠</span> {passError}
            </div>
          )}
          {passSaved && (
            <div className="mb-5 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-700 flex items-center gap-2">
              <ShieldCheck size={15} /> Password updated successfully!
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={passwords.current}
                  onChange={e => setPasswords(p => ({ ...p, current: e.target.value }))}
                  type={showCurrent ? 'text' : 'password'}
                  placeholder="Enter current password"
                  className={ic(false)} />
                <button type="button" onClick={() => setShowCurrent(v => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                  {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={passwords.newPass}
                  onChange={e => setPasswords(p => ({ ...p, newPass: e.target.value }))}
                  type={showNew ? 'text' : 'password'}
                  placeholder="Enter new password"
                  className={ic(false)} />
                <button type="button" onClick={() => setShowNew(v => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                  {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {passwords.newPass && (
                <div className="mt-2 flex gap-1">
                  {[1,2,3,4].map(i => (
                    <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${
                      passwords.newPass.length >= i * 3
                        ? passwords.newPass.length >= 12 ? 'bg-emerald-500'
                          : passwords.newPass.length >= 8 ? 'bg-amber-400'
                          : 'bg-red-400'
                        : 'bg-gray-200'
                    }`} />
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={passwords.confirm}
                  onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))}
                  type={showConfirm ? 'text' : 'password'}
                  placeholder="Confirm new password"
                  className={ic(passwords.confirm && passwords.confirm !== passwords.newPass)} />
                <button type="button" onClick={() => setShowConfirm(v => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {passwords.confirm && passwords.confirm !== passwords.newPass && (
                <p className="text-xs text-red-500 mt-1.5">Passwords do not match</p>
              )}
              {passwords.confirm && passwords.confirm === passwords.newPass && passwords.newPass && (
                <p className="text-xs text-emerald-600 mt-1.5 flex items-center gap-1"><ShieldCheck size={12} /> Passwords match</p>
              )}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between pt-5 border-t border-gray-100">
            <p className="text-xs text-gray-400">Use at least 6 characters with a mix of letters and numbers.</p>
            <button type="submit" disabled={passLoading}
              className={`flex items-center gap-2 px-6 py-2.5 text-sm font-medium rounded-xl transition-all shadow-sm disabled:opacity-60 ${passSaved ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white hover:bg-amber-600 shadow-amber-200'}`}>
              <KeyRound size={15} />{passLoading ? 'Updating...' : passSaved ? 'Updated!' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
