import { Link } from 'react-router-dom'
import { getFeaturedProjects, getOwner } from '../hooks/useProjects'
import ProjectCard from '../components/ProjectCard'
import TagPill from '../components/TagPill'

export default function Home() {
  const owner = getOwner()
  const featuredProjects = getFeaturedProjects()

  return (
    <div className="container">
      {/* Hero Section */}
      <section className="hero animate-in">
        <p className="hero__eyebrow">{owner.title}</p>
        <h1 className="hero__title">
          Hi, I'm <em>{owner.name}</em>
        </h1>
        <p className="hero__subtitle">
          Building robust systems and integrations.{' '}
          Focused on {owner.focus.length === 1
            ? owner.focus[0]
            : `${owner.focus.slice(0, -1).join(', ')} & ${owner.focus[owner.focus.length - 1]}`}.
        </p>
        <div className="hero__tags">
          {owner.primary_stack.map(tech => (
            <TagPill key={tech} tag={tech} />
          ))}
        </div>
        <Link to="/projects" className="hero__cta">
          View Projects
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </Link>
      </section>

      {/* Featured Projects */}
      <section className="section animate-in animate-in-delay-2">
        <div className="section__header">
          <h2 className="section__title">Featured Projects</h2>
          <Link to="/projects" className="section__link">
            View all
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </Link>
        </div>
        <div className="projects-grid">
          {featuredProjects.map((project, index) => (
            <div key={project.id} className={`animate-in animate-in-delay-${index + 2}`}>
              <ProjectCard project={project} />
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

