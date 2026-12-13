import './App.css'
import GroundStation from './components/GroundStation'
import Projects from './components/Projects'
import Timeline from './components/Timeline'
import Publications from './components/Publications'
import Skills from './components/Skills'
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
        <Timeline />
        <br/>

        <Publications />
        <br/>

        <Skills />
        <br/>

        <Footer />
      </div>
    </>
  )
}

export default App

