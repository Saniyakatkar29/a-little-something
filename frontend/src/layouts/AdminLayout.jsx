import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Users, Mail, MessagesSquare,
  BarChart3, Settings, LogOut, Camera, Menu, X, Heart
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { motion, AnimatePresence } from 'framer-motion'

const links = [
  { to: '/admin/dashboard',      label: 'Overview',          icon: LayoutDashboard },
  { to: '/admin/friends',        label: 'Manage Friends',    icon: Users },
  { to: '/admin/letters',        label: 'Letters',           icon: Mail },
  { to: '/admin/memories',       label: 'Memory Lanes',      icon: Camera },
  { to: '/admin/conversations',  label: 'Conversations',     icon: MessagesSquare },
  { to: '/admin/stats',          label: 'Reactions',         icon: BarChart3 },
  { to: '/admin/saniya-letters', label: 'Letters to Me',     icon: Heart },
  { to: '/admin/settings',       label: 'Settings',          icon: Settings },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = async () => {
    try { await logout() } catch {}
    navigate('/')
  }

  const SidebarContent = ({ onLinkClick, mobile = false }) => (
    <div style={{
      display: 'flex', flexDirection: 'column',
      height: '100%', minHeight: 0, boxSizing: 'border-box', padding: '16px 0',
    }}>
      {/* Logo */}
      <div style={{ padding: '8px 20px 24px' }}>
        <p style={{
          fontFamily: 'Playfair Display, serif',
          fontSize: '18px', color: '#8D555B',
          margin: 0, lineHeight: 1.2,
        }}>
          A Little Something
        </p>
        <p style={{
          fontFamily: 'Caveat, cursive',
          fontSize: '14px', color: '#888',
          margin: '4px 0 0',
        }}>
          Saniya's desk ♡
        </p>
      </div>

      {mobile && (
        <button
          type="button"
          onClick={() => {
            onLinkClick()
            handleLogout()
          }}
          style={{
            display: 'flex', alignItems: 'center', gap: '14px',
            margin: '0 12px 12px', padding: '12px 8px',
            background: 'rgba(141,85,91,0.08)', border: '1px solid #F3E9DD',
            borderRadius: '10px', cursor: 'pointer',
            fontFamily: 'DM Sans, sans-serif', fontSize: '15px',
            color: '#8D555B', textAlign: 'left',
          }}
        >
          <LogOut size={20} /> Log out
        </button>
      )}

      {/* Nav links */}
      <nav style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onLinkClick}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              padding: '12px 20px',
              textDecoration: 'none',
              fontFamily: 'DM Sans, sans-serif',
              fontSize: '15px',
              fontWeight: isActive ? 600 : 400,
              color: isActive ? '#8D555B' : '#583D3C',
              background: isActive ? 'rgba(141,85,91,0.08)' : 'transparent',
              borderRight: isActive ? '3px solid #8D555B' : '3px solid transparent',
              transition: 'all 0.15s',
            })}
          >
            {({ isActive }) => (
              <>
                <Icon size={20} color={isActive ? '#8D555B' : '#888'} />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Profile + logout */}
      <div style={{ padding: '12px 20px', borderTop: '1px solid #F3E9DD', flexShrink: 0, background: '#FFFDF9' }}>
        <div style={{
          display: 'flex', alignItems: 'center',
          gap: '10px', marginBottom: '12px',
        }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '50%',
            background: 'linear-gradient(135deg, #fce4ec, #e8f5e9)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'Caveat, cursive', fontSize: '16px', color: '#8D555B',
            border: '2px solid #D9BFAE', flexShrink: 0,
          }}>
            {user?.display_name?.[0] || 'S'}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <p style={{
              fontFamily: 'DM Sans, sans-serif', fontSize: '13px',
              fontWeight: 600, color: '#583D3C',
              margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
              {user?.display_name}
            </p>
            <p style={{
              fontFamily: 'DM Sans, sans-serif', fontSize: '11px',
              color: '#888', margin: 0,
            }}>
              admin
            </p>
          </div>
        </div>
        {!mobile && (
          <button
            onClick={handleLogout}
            style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              width: '100%', padding: '10px 0',
              background: 'none', border: 'none', cursor: 'pointer',
              fontFamily: 'DM Sans, sans-serif', fontSize: '14px',
              color: '#888', transition: 'color 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#8D555B'}
            onMouseLeave={e => e.currentTarget.style.color = '#888'}
          >
            <LogOut size={18} /> Log out
          </button>
        )}
      </div>
    </div>
  )

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#F3E9DD' }}>

      {/* ── DESKTOP SIDEBAR (always visible ≥ 1024px) ── */}
      <aside style={{
        width: '240px',
        background: '#FFFDF9',
        borderRight: '1px solid #F3E9DD',
        position: 'sticky',
        top: 0,
        height: '100vh',
        flexShrink: 0,
        display: 'none',
        // Show on desktop via inline media query workaround — handled by class below
      }}
        className="admin-sidebar-desktop"
      >
        <SidebarContent onLinkClick={() => {}} />
      </aside>

      {/* ── MOBILE HEADER ── */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0,
        height: '56px',
        background: '#FFFDF9',
        borderBottom: '1px solid #F3E9DD',
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px',
        zIndex: 100,
      }}
        className="admin-mobile-header"
      >
        <span style={{ fontFamily: 'Caveat, cursive', fontSize: '20px', color: '#8D555B' }}>
          A Little Something ♡
        </span>
        <button
          onClick={() => setOpen(o => !o)}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            padding: '8px', borderRadius: '8px',
            color: '#583D3C',
          }}
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* ── MOBILE DRAWER ── */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              style={{
                position: 'fixed', inset: 0, background: 'rgba(88,61,60,0.4)',
                zIndex: 110,
              }}
            />
            {/* Drawer */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              style={{
                position: 'fixed', top: 0, left: 0,
                width: '260px', height: '100vh',
                background: '#FFFDF9',
                zIndex: 120,
                overflowY: 'auto',
              }}
            >
              <SidebarContent onLinkClick={() => setOpen(false)} mobile />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── MAIN CONTENT ── */}
      <main style={{
        flex: 1,
        padding: '24px',
        maxWidth: '900px',
        width: '100%',
      }}
        className="admin-main"
      >
        <p style={{
          fontFamily: 'Caveat, cursive', fontSize: '18px',
          color: '#888', marginBottom: '20px',
        }}>
          welcome back, {user?.display_name} ♡
        </p>
        <Outlet />
      </main>

      {/* ── Responsive CSS ── */}
      <style>{`
        /* Desktop: show sidebar, hide mobile header */
        @media (min-width: 1024px) {
          .admin-sidebar-desktop { display: block !important; }
          .admin-mobile-header   { display: none !important; }
          .admin-main            { padding-top: 24px !important; }
        }
        /* Mobile: hide sidebar, add top padding for header */
        @media (max-width: 1023px) {
          .admin-sidebar-desktop { display: none !important; }
          .admin-mobile-header   { display: flex !important; }
          .admin-main            { padding-top: 72px !important; }
        }
      `}</style>
    </div>
  )
}
