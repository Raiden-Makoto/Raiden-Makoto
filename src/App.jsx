import './App.css'
import Header from './components/Header'
import About from './components/About'
import Projects from './components/Projects'
import Publications from './components/Publications'
import Skills from './components/Skills'
import Footer from './components/Footer'

function App() {
  return (
    <>
      <Header />
      
      <div className="main-content">
        <About />
        <br/>
        
        <Projects />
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

