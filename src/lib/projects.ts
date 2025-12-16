import projectsJson from "../data/projects.json";
import {
  type Project,
  type ProjectsData,
  type Owner,
  validateProjectsData,
  validateUniqueIds,
} from "./projects.schema";

// ============================================================================
// DATA LOADING & VALIDATION
// ============================================================================

let cachedData: ProjectsData | null = null;

/**
 * Loads and validates the projects data.
 * Results are cached after first successful validation.
 * @throws {Error} if validation fails with detailed error message
 */
function loadProjectsData(): ProjectsData {
  if (cachedData) {
    return cachedData;
  }

  // Validate against schema - will throw if data doesn't conform
  const validatedData = validateProjectsData(projectsJson);

  // Additional validation: ensure unique IDs for routing
  validateUniqueIds(validatedData.projects);

  cachedData = validatedData;
  return cachedData;
}

// ============================================================================
// PUBLIC API - STRICT (no fallbacks)
// ============================================================================

/**
 * Returns all projects, validated and typed.
 * Projects are returned in their original order from the JSON file.
 */
export function getAllProjects(): Project[] {
  const data = loadProjectsData();
  return data.projects;
}

/**
 * Returns a single project by its ID (routing key).
 * 
 * @param id - The unique project identifier (slug format)
 * @returns The project if found, undefined otherwise
 * 
 * STRICT: Returns undefined if not found. UI must handle this case.
 */
export function getProjectBySlug(id: string): Project | undefined {
  const data = loadProjectsData();
  return data.projects.find((project) => project.id === id);
}

/**
 * Returns all featured projects, sorted by priority (1 = highest).
 * 
 * STRICT: Returns only projects with `featured: true`.
 * Projects are sorted by priority (ascending). Projects without
 * priority are sorted to the end in their original order.
 * 
 * @returns Array of featured projects, may be empty if none are featured.
 */
export function getFeaturedProjects(): Project[] {
  const data = loadProjectsData();

  return data.projects
    .filter((project) => project.featured === true)
    .sort((a, b) => {
      // Both have priority: sort ascending (1 = first)
      if (a.priority !== undefined && b.priority !== undefined) {
        return a.priority - b.priority;
      }
      // Only a has priority: a comes first
      if (a.priority !== undefined) {
        return -1;
      }
      // Only b has priority: b comes first
      if (b.priority !== undefined) {
        return 1;
      }
      // Neither has priority: maintain original order
      return 0;
    });
}

/**
 * Returns the owner information.
 */
export function getOwner(): Owner {
  const data = loadProjectsData();
  return data.owner;
}

/**
 * Returns projects filtered by tag (case-insensitive).
 */
export function getProjectsByTag(tag: string): Project[] {
  const data = loadProjectsData();
  const normalizedTag = tag.toLowerCase();

  return data.projects.filter((project) =>
    project.tags.some((t) => t.toLowerCase() === normalizedTag)
  );
}

/**
 * Returns projects filtered by status.
 */
export function getProjectsByStatus(
  status: "Completed" | "In progress" | "Paused" | "Planned"
): Project[] {
  const data = loadProjectsData();
  return data.projects.filter((project) => project.status === status);
}

/**
 * Returns all unique tags across all projects.
 */
export function getAllTags(): string[] {
  const data = loadProjectsData();
  const tagsSet = new Set<string>();

  data.projects.forEach((project) => {
    project.tags.forEach((tag) => tagsSet.add(tag));
  });

  return Array.from(tagsSet).sort();
}

/**
 * Returns the full validated data object (owner + projects).
 * Use this when you need access to the complete data structure.
 */
export function getProjectsData(): ProjectsData {
  return loadProjectsData();
}

// ============================================================================
// TYPE HELPERS
// ============================================================================

/**
 * Check if a project has a GitHub link.
 */
export function hasGithubLink(project: Project): boolean {
  return Boolean(project.links?.github && project.links.github.length > 0);
}

/**
 * Check if a project has a demo link.
 */
export function hasDemoLink(project: Project): boolean {
  return Boolean(project.links?.demo && project.links.demo.length > 0);
}

/**
 * Check if a project has any links.
 */
export function hasAnyLinks(project: Project): boolean {
  return hasGithubLink(project) || hasDemoLink(project);
}

// Re-export types for convenience
export type { Project, ProjectsData, Owner, Stack, ProjectLinks } from "./projects.schema";
