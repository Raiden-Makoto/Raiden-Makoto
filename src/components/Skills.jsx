function Skills({ posters = false }) {
  return (
    <section id={posters ? undefined : 'skills'} className={posters ? 'concourse-posters' : 'content-section'} aria-label={posters ? 'Tech stack posters' : undefined}>
      {!posters && <h1>Tech Stack</h1>}
      <div className="skills-grid">
        <div className="skill-card">
          <h3>Languages</h3>
          <ul>
            <li>
              Python
              <img className="skill-icon" alt="Python" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg" />
            </li>
            <li>
              C++
              <img className="skill-icon" alt="C++" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg" />
            </li>
            <li>
              JavaScript
              <img className="skill-icon" alt="JavaScript" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg" />
            </li>
            <li>
              HTML/CSS
              <img className="skill-icon" alt="HTML5" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg" />
            </li>
            <li>
              R
              <img className="skill-icon" alt="R" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/r/r-original.svg" />
            </li>
            <li>
              SQL
              <svg className="skill-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" role="img" aria-label="SQL">
                <ellipse cx="12" cy="5" rx="8" ry="3" />
                <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
              </svg>
            </li>
            <li>
              Swift
              <img className="skill-icon" alt="Swift" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/swift/swift-original.svg" />
            </li>
          </ul>
        </div>

        <div className="skill-card">
          <h3>Frameworks</h3>
          <ul>
            <li>
              React JS
              <img className="skill-icon" alt="React" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg" />
            </li>
            <li>
              Vite
              <img className="skill-icon" alt="Vite" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vite/vite-original.svg" />
            </li>
            <li>
              FastAPI
              <img className="skill-icon" alt="FastAPI" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/fastapi/fastapi-original.svg" />
            </li>
            <li>
              PyTorch
              <img className="skill-icon" alt="PyTorch" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/pytorch/pytorch-original.svg" />
            </li>
            <li>
              Hugging Face
              <img className="skill-icon" alt="Hugging Face" src="https://huggingface.co/front/assets/huggingface_logo-noborder.svg" />
            </li>
            <li>
              Metal / MLX
              <img className="skill-icon" alt="Apple" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/apple/apple-original.svg" />
            </li>
            <li>
              Triton / TileLang
              <img className="skill-icon skill-icon-wide" alt="TileLang" src="https://cdn.jsdelivr.net/gh/tile-ai/tilelang@main/images/logo-row.svg" />
            </li>
          </ul>
        </div>

        <div className="skill-card">
          <h3>Developer Tools</h3>
          <ul>
            <li>
              VS Code
              <img className="skill-icon" alt="VS Code" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg" />
            </li>
            <li>
              Git
              <img className="skill-icon" alt="Git" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg" />
            </li>
            <li>
              GitHub
              <img className="skill-icon" alt="GitHub" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg" />
            </li>
            <li>
              Jupyter
              <img className="skill-icon" alt="Jupyter" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/jupyter/jupyter-original.svg" />
            </li>
            <li>
              Docker
              <img className="skill-icon" alt="Docker" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg" />
            </li>
            <li>
              Vercel
              <svg className="skill-icon" viewBox="0 0 24 24" fill="currentColor" role="img" aria-label="Vercel">
                <path d="M12 3 24 24H0Z" />
              </svg>
            </li>
          </ul>
        </div>
      </div>
    </section>
  )
}

export default Skills
