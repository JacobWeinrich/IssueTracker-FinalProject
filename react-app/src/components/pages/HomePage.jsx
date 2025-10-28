import * as loaders from "react-spinners"

function HomePage() {
  return (
    <>
      <main id="home-page" className="pt-4 pb-4">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-10 col-xl-8">
              <div className="page-bg p-4 p-md-5 fade-in">
                {/* Hero Section */}
                <div className="text-center mb-5">
                  <h4 className="aFont-study-italic tWeight-medium tColor-secondary tSize-xl mb-3">
                    Jacob Weinrich&apos;s
                  </h4>
                  <h1 className="aFont-study-italic tWeight-bold text-gradient tSize-4xl mb-4">
                    Issue Tracker
                  </h1>
                  <hr className="hr-gradient" />
                </div>

                {/* Description Section */}
                <div className="text-center mb-5">
                  <h2 className="aFont-kristal-bold tColor-primary tSize-2xl mb-4">
                    ~ What Is It ~
                  </h2>
                  <div className="row justify-content-center">
                    <div className="col-lg-8">
                      <p className="aFont-study-italic tSize-lg tLeading-relaxed tColor-black">
                        The <span className="tWeight-semibold tColor-primary">Issue Tracker</span> is a comprehensive 
                        class project developed during my 3rd semester of{" "}
                        <span className="tWeight-semibold tColor-primary">Web & App Development</span> course at{" "}
                        <span className="tWeight-semibold tColor-primary">Ranken Technical College</span>.
                      </p>
                      <div className="alert alert-info mt-3" role="alert">
                        <i className="fas fa-graduation-cap me-2"></i>
                        <strong>Portfolio Project:</strong> This is a school project showcasing my development skills.
                      </div>
                    </div>
                  </div>
                </div>

                {/* Features Section */}
                <div className="row g-4 mb-5">
                  <div className="col-md-4">
                    <div className="card h-100 border-0 shadow-sm">
                      <div className="card-body text-center p-4">
                        <div className="mb-3">
                          <i className="fas fa-bug tColor-primary tSize-3xl"></i>
                        </div>
                        <h5 className="tWeight-semibold tColor-primary mb-3">Bug Management</h5>
                        <p className="tColor-secondary tSize-sm">
                          Track, classify, and manage software issues with ease
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="card h-100 border-0 shadow-sm">
                      <div className="card-body text-center p-4">
                        <div className="mb-3">
                          <i className="fas fa-users tColor-success tSize-3xl"></i>
                        </div>
                        <h5 className="tWeight-semibold tColor-success mb-3">User Management</h5>
                        <p className="tColor-secondary tSize-sm">
                          Comprehensive user system with role-based permissions
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="card h-100 border-0 shadow-sm">
                      <div className="card-body text-center p-4">
                        <div className="mb-3">
                          <i className="fas fa-comments tColor-accent tSize-3xl"></i>
                        </div>
                        <h5 className="tWeight-semibold tColor-accent mb-3">Live Chat</h5>
                        <p className="tColor-secondary tSize-sm">
                          Real-time communication for better collaboration
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Technology Stack */}
                <div className="text-center">
                  <h3 className="aFont-kristal-bold tColor-primary tSize-xl mb-4">
                    Built With Modern Technologies
                  </h3>
                  <div className="row justify-content-center g-3 mb-4">
                    <div className="col-auto">
                      <span className="badge bg-primary tSize-sm px-3 py-2">React</span>
                    </div>
                    <div className="col-auto">
                      <span className="badge bg-success tSize-sm px-3 py-2">Node.js</span>
                    </div>
                    <div className="col-auto">
                      <span className="badge bg-info tSize-sm px-3 py-2">MongoDB</span>
                    </div>
                    <div className="col-auto">
                      <span className="badge bg-warning tSize-sm px-3 py-2">Bootstrap</span>
                    </div>
                    <div className="col-auto">
                      <span className="badge bg-secondary tSize-sm px-3 py-2">Express</span>
                    </div>
                  </div>
                  
                  {/* Portfolio Link */}
                  <div className="mt-4">
                    <a 
                      href="https://JakeWeinrich.com" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="btn btn-outline-primary btn-lg px-4 py-2"
                    >
                      <i className="fas fa-globe me-2"></i>
                      Visit My Portfolio
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

export default HomePage;
