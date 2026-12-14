import './Footer.css'

function Footer() {
  const now = new Date()
  return (
    <footer className="footer">
      <div className="footer-content">
        <p>Last updated: {now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        <p>&copy; {now.getFullYear()} Max Cui</p>
      </div>
    </footer>
  )
}

export default Footer
