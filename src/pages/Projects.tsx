import { useState, useMemo } from 'react'
import { searchProjects, getAllTags } from '../hooks/useProjects'
import ProjectCard from '../components/ProjectCard'
import SearchBar from '../components/SearchBar'
import TagPill from '../components/TagPill'

export default function Projects() {
  const [query, setQuery] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  
  const allTags = useMemo(() => getAllTags(), [])
  const filteredProjects = useMemo(
    () => searchProjects(query, selectedTags),
    [query, selectedTags]
  )

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    )
  }

  const clearFilters = () => {
    setQuery('')
    setSelectedTags([])
  }

  const hasFilters = query || selectedTags.length > 0

  return (
    <div className="container">
      <header className="page-header animate-in">
        <h1 className="page-header__title">Projects</h1>
        <p className="page-header__subtitle">
          A collection of work spanning systems, integrations, and audio/TTS tooling.
        </p>
      </header>

      <div className="animate-in animate-in-delay-1">
        <SearchBar 
          value={query}
          onChange={setQuery}
          placeholder="Search by name, stack, or tags..."
        />
      </div>

      <div className="tag-filter animate-in animate-in-delay-2">
        {allTags.map(tag => (
          <TagPill
            key={tag}
            tag={tag}
            clickable
            active={selectedTags.includes(tag)}
            onClick={() => toggleTag(tag)}
          />
        ))}
      </div>

      {filteredProjects.length > 0 ? (
        <div className="projects-grid">
          {filteredProjects.map((project, index) => (
            <div key={project.id} className={`animate-in animate-in-delay-${Math.min(index + 2, 4)}`}>
              <ProjectCard project={project} />
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state animate-in animate-in-delay-3">
          <div className="empty-state__icon">🔍</div>
          <h3 className="empty-state__title">No projects found</h3>
          <p>Try adjusting your search or filters.</p>
          {hasFilters && (
            <button 
              onClick={clearFilters}
              style={{ 
                marginTop: '1rem',
                background: 'none',
                border: 'none',
                color: 'var(--color-accent)',
                cursor: 'pointer',
                fontSize: '0.9rem'
              }}
            >
              Clear all filters
            </button>
          )}
        </div>
      )}
    </div>
  )
}

