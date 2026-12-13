import './App.css'
import GroundStation from './components/GroundStation'
import Projects from './components/Projects'
import Publications from './components/Publications'
import Footer from './components/Footer'

// Keep the original project section available during the redesign.
const SHOW_PROJECTS = false

function App() {
  return (
    <>
      <div className="main-content">
        <GroundStation />
        <br/>
        
        {SHOW_PROJECTS && <Projects />}
        <Publications />
        <br/>

        <Footer />
      </div>
    </>
  )
}

export default App

