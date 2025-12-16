import { Link } from 'react-router-dom'
import type { Project } from '../lib/projects'
import TagPill from './TagPill'

interface ProjectCardProps {
  project: Project
}

function getStatusClass(status: string): string {
  const lower = status.toLowerCase()
  if (lower === 'completed') return 'project-card__status--completed'
  if (lower === 'in progress') return 'project-card__status--in-progress'
  if (lower === 'paused') return 'project-card__status--paused'
  return ''
}

export default function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Link to={`/projects/${project.id}`} className="project-card__link">
      <article className="project-card">
        <div className="project-card__header">
          <span className="project-card__category">{project.category}</span>
          <span className={`project-card__status ${getStatusClass(project.status)}`}>
            {project.status}
          </span>
        </div>
        <h3 className="project-card__title">{project.name}</h3>
        <p className="project-card__description">{project.one_liner}</p>
        <div className="project-card__tags">
          {project.tags.slice(0, 4).map(tag => (
            <TagPill key={tag} tag={tag} />
          ))}
          {project.tags.length > 4 && (
            <TagPill tag={`+${project.tags.length - 4}`} />
          )}
        </div>
      </article>
    </Link>
  )
}
