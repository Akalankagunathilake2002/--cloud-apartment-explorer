import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { GalleryPage } from './pages/GalleryPage'
import { ExplorerPage } from './pages/ExplorerPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<GalleryPage />} />
        <Route path="/apartment/:slug" element={<ExplorerPage />} />
        <Route path="*" element={<GalleryPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
