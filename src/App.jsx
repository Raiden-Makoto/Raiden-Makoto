import './App.css'
import GroundStation from './components/GroundStation'
import Projects from './components/Projects'
import Publications from './components/Publications'
import Footer from './components/Footer'

// Keep the original sections available during the station redesign.
const SHOW_PROJECTS = false
const SHOW_PUBLICATIONS = false

function App() {
  return (
    <>
      <div className="main-content">
        <GroundStation />
        <br/>
        
        {SHOW_PROJECTS && <Projects />}
        {SHOW_PUBLICATIONS && <Publications />}
        <br/>

        <Footer />
      </div>
    </>
  )
}

export default App

