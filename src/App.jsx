import './App.css'
import Header from './components/Header'
import About from './components/About'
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
      <Header />
      
      <div className="main-content">
        <About />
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

