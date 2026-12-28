import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

import LandingPage from './pages/LandingPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import ChangePasswordPage from './pages/ChangePasswordPage.jsx'
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx'
import NotFound from './pages/NotFound.jsx'

import AdminLayout from './layouts/AdminLayout.jsx'
import AdminOverview from './pages/admin/AdminOverview.jsx'
import ManageFriends from './pages/admin/ManageFriends.jsx'
import LetterManagement from './pages/admin/LetterManagement.jsx'
import LetterEditor from './pages/admin/LetterEditor.jsx'
import AdminConversations from './pages/admin/AdminConversations.jsx'
import ConversationThread from './pages/admin/ConversationThread.jsx'
import ReadingStats from './pages/admin/ReadingStats.jsx'
import AdminSettings from './pages/admin/AdminSettings.jsx'
import SaniyaLetters from './pages/admin/SaniyaLetters.jsx'
import ManageMemories from './pages/admin/ManageMemories.jsx'

import RecipientLayout from './layouts/RecipientLayout.jsx'
import MyLetter from './pages/recipient/MyLetter.jsx'
import MyConversation from './pages/recipient/MyConversation.jsx'
import MyTimeCapsule from './pages/recipient/MyTimeCapsule.jsx'
import MyProfile from './pages/recipient/MyProfile.jsx'
import MemoryLane from './pages/recipient/MemoryLane.jsx'
import LetterToSaniya from './pages/recipient/LetterToSaniya.jsx'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/change-password" element={<ChangePasswordPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* Admin */}
        <Route element={<ProtectedRoute role="admin" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminOverview />} />
            <Route path="friends" element={<ManageFriends />} />
            <Route path="letters" element={<LetterManagement />} />
            <Route path="letters/new" element={<LetterEditor />} />
            <Route path="letters/:letterId/edit" element={<LetterEditor />} />
            <Route path="conversations" element={<AdminConversations />} />
            <Route path="conversations/:recipientId" element={<ConversationThread />} />
            <Route path="stats" element={<ReadingStats />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="saniya-letters" element={<SaniyaLetters />} />
            <Route path="memories" element={<ManageMemories />} />
          </Route>
        </Route>

        {/* Recipient */}
        <Route element={<ProtectedRoute role="recipient" />}>
          <Route path="/dashboard" element={<RecipientLayout />}>
            <Route index element={<Navigate to="/dashboard/letter" replace />} />
            <Route path="letter" element={<MyLetter />} />
            <Route path="messages" element={<MyConversation />} />
            <Route path="capsule" element={<MyTimeCapsule />} />
            <Route path="profile" element={<MyProfile />} />
            <Route path="memories" element={<MemoryLane />} />
            <Route path="letter-to-saniya" element={<LetterToSaniya />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  )
}
