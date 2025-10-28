
function FooterComp() {
  return (
    <>
      <footer className="footer-modern">
        <div className="container">
          <div className="footer-content">
            <div className="footer-brand">
              <h6 className="tWeight-semibold mb-1">
                <i className="fas fa-bug me-2 tColor-accent"></i>
                Issue Tracker
              </h6>
              <small className="tColor-light">
                &copy; {new Date().getFullYear()} Jacob Weinrich. All rights reserved.
              </small>
            </div>
            
            <div className="footer-links">
              <a href="/" className="tSize-sm">
                <i className="fas fa-home me-1"></i>Home
              </a>
              <a href="/page/bugs/list" className="tSize-sm">
                <i className="fas fa-list me-1"></i>Bugs
              </a>
              <a href="/page/users/list" className="tSize-sm">
                <i className="fas fa-users me-1"></i>Users
              </a>
              <a href="/page/login" className="tSize-sm">
                <i className="fas fa-sign-in-alt me-1"></i>Login
              </a>
            </div>
            
            <div className="footer-social">
              <a href="https://github.com/JacobWeinrich" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                <i className="fab fa-github"></i>
              </a>
              <a href="https://www.linkedin.com/in/jacob-weinrich/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                <i className="fab fa-linkedin"></i>
              </a>
              <a href="mailto:Jacobw@segotw.com" aria-label="Email">
                <i className="fas fa-envelope"></i>
              </a>
              <a href="https://JakeWeinrich.com" target="_blank" rel="noopener noreferrer" aria-label="Portfolio">
                <i className="fas fa-globe"></i>
              </a>
            </div>
          </div>
          
          <hr className="my-3" style={{ borderColor: 'rgba(255, 255, 255, 0.2)' }} />
          
          <div className="text-center">
            <small className="tColor-light tSize-xs">
              Built with <i className="fas fa-heart tColor-red"></i> using React, Node.js, and MongoDB
            </small>
            <br />
            <small className="tColor-light tSize-xs">
              Visit my portfolio: <a href="https://JakeWeinrich.com" target="_blank" rel="noopener noreferrer" className="tColor-accent text-decoration-none">JakeWeinrich.com</a>
            </small>
          </div>
        </div>
      </footer>
    </>
  );
}

export default FooterComp;
