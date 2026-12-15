import AsciiWordmark from "./components/AsciiWordmark";
import "./App.css";
import SectionLink from "./components/SectionLink";
import useSectionFocus from "./components/useSectionFocus";

export default function App() {
  useSectionFocus();

  return (
    <>
      <header className="site-header" aria-label="Site header">
        <nav className="header-nav" aria-label="Main navigation">
          <div className="nav-group">
            <SectionLink href="#work">WORK</SectionLink>
          </div>

          <a
            className="home-link"
            href="#top"
            aria-label="Caitlyn Lee - back to top"
          />

          <div className="nav-group nav-group-right">
            <SectionLink href="#resume">RÉSUMÉ</SectionLink>
          </div>
        </nav>
      </header>
      <AsciiWordmark />

      <main>
        <section id="top" className="hero" aria-label="Introduction">
          <h1 className="sr-only">Caitlyn Lee</h1>
          <p className="scroll-hint">SCROLL TO EXPLORE ↓</p>
        </section>

        <section className="work">
          <div className="introduction">
            <img
              className="portrait"
              src={`${import.meta.env.BASE_URL}portrait.jpg`}
              alt="Caitlyn Lee"
              width={320}
              height={400}
            />

            <div className="introduction-text">
              <p>
                I'm Caitlyn, a computer science and business analytics student at UC San Diego.
              </p>
              <p>
                Having studied art in high school, 
                I like to explore how design simplifies complex ideas.
              </p>

              <div className="social-links">
                <a
                  href="https://github.com/esokite3"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>

                <a
                  href="https://linkedin.com/in/caitlyn-lee3"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn
                </a>

                <a href="mailto:leecaitlyn33@gmail.com">Email</a>
            </div>
          </div>
        </div>
      </section>

        <section id="work" className="work">
          <div className="work-heading">
            <h2>WORK</h2>
          </div>

          <div className="project-list">
            <article className="project project-tully">
              <div className="project-visual">
                <span className="project-number" aria-hidden="true">01</span>
                <img
                  src={`${import.meta.env.BASE_URL}tully-preview.png`}
                  alt="Tully ID"
                  loading="lazy"
                />
              </div>

              <div className="project-details">
                <p className="project-category">Full-stack development</p>
                <h3>Tully ID</h3>
                <p>
                  A private editor and public profile that help athletes
                  tell their story.
                </p>
              </div>
            </article>

            <article className="project project-basketball">
              <div className="project-visual">
                <span className="project-number" aria-hidden="true">02</span>
                <img
                  src={`${import.meta.env.BASE_URL}basketball-preview.png`}
                  alt="Season forecasts from my UCSD basketball prediction project"
                  loading="lazy"
                />
              </div>

              <div className="project-details">
                <p className="project-category">
                  Machine learning · Data visualization
                </p>
                <h3>What’s next for the Tritons?</h3>
                <p>
                  Exploring basketball season outcomes through
                  predictive models and simulation.
                </p>
              </div>
            </article>

            <h3>etc...</h3>
          </div>
        </section>

        <section id="resume" className="resume-section">
          <h2>RÉSUMÉ</h2>

          <img
            className="resume-image"
            src={`${import.meta.env.BASE_URL}resume.png`}
            alt="Caitlyn Lee’s résumé"
            loading="lazy"
          />
        </section>
      </main>
    </>
  );
}
