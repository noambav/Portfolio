/**
 * Re-export from canonical library with UI-specific helpers
 * 
 * This module wraps the canonical src/lib/projects.ts and provides
 * additional UI-specific utilities (e.g., search).
 * 
 * STRICT CONTRACT: No fallbacks. Data is validated by schema.
 */

// Re-export everything from the canonical library
export {
  getAllProjects,
  getProjectBySlug,
  getFeaturedProjects,
  getOwner,
  getProjectsByTag,
  getAllTags,
  hasGithubLink,
  hasDemoLink,
  hasAnyLinks,
} from '../lib/projects'

export type { Project, Owner } from '../lib/projects'

import { getAllProjects } from '../lib/projects'
import type { Project } from '../lib/projects'

/**
 * Search projects by query string (matches title, tags, stack)
 */
export function searchProjects(query: string, selectedTags: string[] = []): Project[] {
  const lowerQuery = query.toLowerCase().trim()
  const allProjects = getAllProjects()
  
  return allProjects.filter(project => {
    // Tag filter
    if (selectedTags.length > 0) {
      const hasTag = selectedTags.some(tag => project.tags.includes(tag))
      if (!hasTag) return false
    }
    
    // Text search
    if (lowerQuery) {
      const matchesName = project.name.toLowerCase().includes(lowerQuery)
      const matchesTags = project.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
      
      // Collect all stack items from all subfields
      const stackItems = [
        ...(project.stack.languages || []),
        ...(project.stack.frameworks || []),
        ...(project.stack.libraries || []),
        ...(project.stack.platforms || []),
        ...(project.stack.tools || []),
        ...(project.stack.sdk || []),
        ...(project.stack.frontend || []),
        ...(project.stack.backend || []),
      ]
      const matchesStack = stackItems.some(item => item.toLowerCase().includes(lowerQuery))
      
      return matchesName || matchesTags || matchesStack
    }
    
    return true
  })
}
