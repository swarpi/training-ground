import { Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import VimPlayground from './pages/vim/VimPlayground'

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/vim" element={<VimPlayground />} />
      <Route path="/vim/:groupId/:challengeId" element={<VimPlayground />} />
    </Routes>
  )
}

export default App
