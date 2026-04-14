
import './App.css'
import { BrowserRouter, Route, Routes } from 'react-router'
import Homepage from './pages/homepage'
import Footer from './components/Footer';

function App() {

  return (
    <>
      <Routes>
        <Route path="/" element={<Homepage />}/>
      </Routes>    '
      <Footer />
    </>


  )
}

export default App
