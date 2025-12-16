import { useParams, Link } from 'react-router-dom'
import { getProjectBySlug, hasGithubLink, hasDemoLink, hasAnyLinks } from '../hooks/useProjects'
import TagPill from '../components/TagPill'

function formatTimeframe(start: string, end: string | null): string {
  const formatDate = (date: string) => {
    const [year, month] = date.split('-')
    if (!month) return year
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    return `${months[parseInt(month, 10) - 1]} ${year}`
  }
  
  if (end) {
    return `${formatDate(start)} – ${formatDate(end)}`
  }
  return `${formatDate(start)} – Present`
}

function getStatusClass(status: string): string {
  const lower = status.toLowerCase()
  if (lower === 'completed') return 'project-card__status--completed'
  if (lower === 'in progress') return 'project-card__status--in-progress'
  if (lower === 'paused') return 'project-card__status--paused'
  return ''
}

interface SectionProps {
  title: string
  children: React.ReactNode
}

function Section({ title, children }: SectionProps) {
  return (
    <section className="project-section">
      <h3 className="project-section__title">{title}</h3>
      {children}
    </section>
  )
}

interface ListSectionProps {
  title: string
  items: string[]
}

function ListSection({ title, items }: ListSectionProps) {
  if (!items || items.length === 0) return null
  
  return (
    <Section title={title}>
      <ul className="project-section__list">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </Section>
  )
}

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>()
  const project = id ? getProjectBySlug(id) : undefined

  if (!project) {
    return (
      <div className="container">
        <div className="not-found animate-in">
          <div className="not-found__code">404</div>
          <h1 className="not-found__title">Project not found</h1>
          <p>The project you're looking for doesn't exist or has been moved.</p>
          <Link to="/projects" className="not-found__link" style={{ marginTop: '1.5rem', display: 'inline-flex' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m15 18-6-6 6-6" />
            </svg>
            Back to projects
          </Link>
        </div>
      </div>
    )
  }

  const stack = project.stack

  return (
    <div className="container">
      <div className="project-detail">
        <Link to="/projects" className="project-detail__back animate-in">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
          Back to projects
        </Link>

        <header className="project-detail__header animate-in animate-in-delay-1">
          <div className="project-detail__meta">
            <span className="project-detail__category">{project.category}</span>
            <span className="project-detail__timeframe">
              {formatTimeframe(project.timeframe.start, project.timeframe.end)}
            </span>
            <span className={`project-detail__status ${getStatusClass(project.status)}`}>
              {project.status}
            </span>
          </div>
          <h1 className="project-detail__title">{project.name}</h1>
          <p className="project-detail__one-liner">{project.one_liner}</p>
          <div className="project-detail__tags">
            {project.tags.map(tag => (
              <TagPill key={tag} tag={tag} />
            ))}
          </div>
          {hasAnyLinks(project) && (
            <div className="project-detail__links">
              {hasGithubLink(project) && (
                <a 
                  href={project.links.github} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="project-detail__link"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                  </svg>
                  GitHub
                </a>
              )}
              {hasDemoLink(project) && (
                <a 
                  href={project.links.demo} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="project-detail__link"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    <polyline points="15 3 21 3 21 9" />
                    <line x1="10" y1="14" x2="21" y2="3" />
                  </svg>
                  Live Demo
                </a>
              )}
            </div>
          )}
        </header>

        <div className="animate-in animate-in-delay-2">
          {/* Highlights - canonical field for key achievements */}
          <ListSection title="Highlights" items={project.highlights} />

          {/* Problem */}
          {project.problem && (
            <Section title="Problem">
              <p className="project-section__content">{project.problem}</p>
            </Section>
          )}

          {/* Solution */}
          {project.solution && (
            <Section title="Solution">
              <p className="project-section__content">{project.solution}</p>
            </Section>
          )}

          {/* Challenges */}
          {project.challenges && project.challenges.length > 0 && (
            <ListSection title="Challenges" items={project.challenges} />
          )}

          {/* Tech Stack - render all stack subfields */}
          {stack && (
            <Section title="Tech Stack">
              <div className="stack-grid">
                {stack.languages && stack.languages.length > 0 && (
                  <div className="stack-group">
                    <div className="stack-group__title">Languages</div>
                    <div className="stack-group__items">
                      {stack.languages.map(lang => (
                        <TagPill key={lang} tag={lang} />
                      ))}
                    </div>
                  </div>
                )}
                {stack.frameworks && stack.frameworks.length > 0 && (
                  <div className="stack-group">
                    <div className="stack-group__title">Frameworks</div>
                    <div className="stack-group__items">
                      {stack.frameworks.map(fw => (
                        <TagPill key={fw} tag={fw} />
                      ))}
                    </div>
                  </div>
                )}
                {stack.libraries && stack.libraries.length > 0 && (
                  <div className="stack-group">
                    <div className="stack-group__title">Libraries</div>
                    <div className="stack-group__items">
                      {stack.libraries.map(lib => (
                        <TagPill key={lib} tag={lib} />
                      ))}
                    </div>
                  </div>
                )}
                {stack.sdk && stack.sdk.length > 0 && (
                  <div className="stack-group">
                    <div className="stack-group__title">SDK</div>
                    <div className="stack-group__items">
                      {stack.sdk.map(sdk => (
                        <TagPill key={sdk} tag={sdk} />
                      ))}
                    </div>
                  </div>
                )}
                {stack.frontend && stack.frontend.length > 0 && (
                  <div className="stack-group">
                    <div className="stack-group__title">Frontend</div>
                    <div className="stack-group__items">
                      {stack.frontend.map(fe => (
                        <TagPill key={fe} tag={fe} />
                      ))}
                    </div>
                  </div>
                )}
                {stack.backend && stack.backend.length > 0 && (
                  <div className="stack-group">
                    <div className="stack-group__title">Backend</div>
                    <div className="stack-group__items">
                      {stack.backend.map(be => (
                        <TagPill key={be} tag={be} />
                      ))}
                    </div>
                  </div>
                )}
                {stack.platforms && stack.platforms.length > 0 && (
                  <div className="stack-group">
                    <div className="stack-group__title">Platforms</div>
                    <div className="stack-group__items">
                      {stack.platforms.map(plat => (
                        <TagPill key={plat} tag={plat} />
                      ))}
                    </div>
                  </div>
                )}
                {stack.tools && stack.tools.length > 0 && (
                  <div className="stack-group">
                    <div className="stack-group__title">Tools</div>
                    <div className="stack-group__items">
                      {stack.tools.map(tool => (
                        <TagPill key={tool} tag={tool} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Section>
          )}

          {/* Features */}
          <ListSection title="Features" items={project.features} />

          {/* Responsibilities */}
          <ListSection title="Responsibilities" items={project.responsibilities} />

          {/* Outcome */}
          {project.outcome && project.outcome.length > 0 && (
            <ListSection title="Outcome" items={project.outcome} />
          )}

          {/* Future Work */}
          {project.future_work && project.future_work.length > 0 && (
            <ListSection title="Future Work" items={project.future_work} />
          )}

          {/* Notes */}
          {project.notes && project.notes.length > 0 && (
            <Section title="Notes">
              <ul className="project-section__list">
                {project.notes.map((note, i) => (
                  <li key={i}>{note}</li>
                ))}
              </ul>
            </Section>
          )}
        </div>
      </div>
    </div>
  )
}
