const Footer = () => {
    return (
      <footer className="footer">
        <div className="footer-content">
          <p>Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          <p>&copy; {new Date().getFullYear()} Max Cui</p>
        </div>
      </footer>
    );
  };
  
  export default Footer;