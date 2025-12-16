import { z } from "zod";

// ============================================================================
// OWNER SCHEMA
// ============================================================================

export const OwnerLinksSchema = z.object({
  github: z.string().optional(),
  linkedin: z.string().optional(),
});

export const OwnerSchema = z.object({
  name: z.string(),
  title: z.string(),
  focus: z.array(z.string()),
  primary_stack: z.array(z.string()),
  links: OwnerLinksSchema,
});

// ============================================================================
// PROJECT SCHEMA
// ============================================================================

export const TimeframeSchema = z.object({
  start: z.string(),
  end: z.string().nullable(),
});

/**
 * Stack schema - flexible to accommodate different project types.
 * All fields optional since projects use different subsets.
 */
export const StackSchema = z.object({
  languages: z.array(z.string()).optional(),
  frameworks: z.array(z.string()).optional(),
  libraries: z.array(z.string()).optional(),
  platforms: z.array(z.string()).optional(),
  tools: z.array(z.string()).optional(),
  // Extended fields for specific project types
  sdk: z.array(z.string()).optional(),
  frontend: z.array(z.string()).optional(),
  backend: z.array(z.string()).optional(),
});

/**
 * Project links - canonical format for UI rendering.
 * Empty strings are allowed (treated as "no link").
 */
export const ProjectLinksSchema = z.object({
  github: z.string().optional(),
  demo: z.string().optional(),
});

/**
 * Project schema - the canonical contract for project data.
 *
 * ROUTING KEY: `id` is the canonical routing identifier.
 * - Must be unique across all projects
 * - Must be URL-safe (slug format: lowercase, hyphens)
 * - Used by getProjectBySlug() for routing
 */
export const ProjectSchema = z.object({
  // ─────────────────────────────────────────────────────────────────────────
  // CORE IDENTIFIERS (required for routing and display)
  // ─────────────────────────────────────────────────────────────────────────
  
  /** Canonical routing key - must be unique, URL-safe slug */
  id: z
    .string()
    .min(1, "Project ID is required")
    .regex(/^[a-z0-9-]+$/, "ID must be lowercase alphanumeric with hyphens"),
  
  /** Display name */
  name: z.string().min(1, "Project name is required"),

  // ─────────────────────────────────────────────────────────────────────────
  // CLASSIFICATION
  // ─────────────────────────────────────────────────────────────────────────
  
  category: z.string(),
  status: z.enum(["Completed", "In progress", "Paused", "Planned"]),
  difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]),
  tags: z.array(z.string()),

  // ─────────────────────────────────────────────────────────────────────────
  // TIMELINE
  // ─────────────────────────────────────────────────────────────────────────
  
  timeframe: TimeframeSchema,

  // ─────────────────────────────────────────────────────────────────────────
  // CONTENT - REQUIRED
  // ─────────────────────────────────────────────────────────────────────────
  
  /** Brief tagline for cards/previews */
  one_liner: z.string().min(1, "One-liner description is required"),
  
  /** Problem statement */
  problem: z.string(),
  
  /** Solution description */
  solution: z.string(),
  
  /**
   * CANONICAL: Key achievements/outcomes for display.
   * This is the field UI should use for bullet points.
   * Previously called "impact" - now normalized to "highlights".
   */
  highlights: z.array(z.string()).min(1, "At least one highlight is required"),
  
  /** Technical responsibilities */
  responsibilities: z.array(z.string()),
  
  /** Key features/capabilities */
  features: z.array(z.string()),

  // ─────────────────────────────────────────────────────────────────────────
  // CONTENT - OPTIONAL
  // ─────────────────────────────────────────────────────────────────────────
  
  /** Technical challenges faced */
  challenges: z.array(z.string()).optional(),
  
  /** Project notes/context */
  notes: z.array(z.string()).optional(),
  
  /** Planned future improvements */
  future_work: z.array(z.string()).optional(),
  
  /** Final outcome/result */
  outcome: z.array(z.string()).optional(),

  // ─────────────────────────────────────────────────────────────────────────
  // TECHNICAL
  // ─────────────────────────────────────────────────────────────────────────
  
  stack: StackSchema,

  // ─────────────────────────────────────────────────────────────────────────
  // LINKS - CANONICAL FORMAT
  // ─────────────────────────────────────────────────────────────────────────
  
  /**
   * Project links in canonical { github?, demo? } format.
   * Empty strings or missing keys = no link.
   */
  links: ProjectLinksSchema,

  // ─────────────────────────────────────────────────────────────────────────
  // UI DISPLAY FLAGS
  // ─────────────────────────────────────────────────────────────────────────
  
  /**
   * Whether to show on home page featured section.
   * REQUIRED - must be explicitly set, no default.
   */
  featured: z.boolean(),
  
  /**
   * Sort order for featured projects (1 = highest priority).
   * Only meaningful when featured: true.
   */
  priority: z.number().int().positive().optional(),
});

// ============================================================================
// ROOT SCHEMA
// ============================================================================

export const ProjectsDataSchema = z.object({
  owner: OwnerSchema,
  projects: z.array(ProjectSchema).min(1, "At least one project is required"),
});

// ============================================================================
// INFERRED TYPES
// ============================================================================

export type Owner = z.infer<typeof OwnerSchema>;
export type OwnerLinks = z.infer<typeof OwnerLinksSchema>;
export type Timeframe = z.infer<typeof TimeframeSchema>;
export type Stack = z.infer<typeof StackSchema>;
export type ProjectLinks = z.infer<typeof ProjectLinksSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type ProjectsData = z.infer<typeof ProjectsDataSchema>;

// ============================================================================
// VALIDATION HELPERS
// ============================================================================

/**
 * Validates projects data and returns a detailed error if validation fails.
 * @throws {Error} with detailed validation message
 */
export function validateProjectsData(data: unknown): ProjectsData {
  const result = ProjectsDataSchema.safeParse(data);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => {
      const path = issue.path.join(".");
      return `  - ${path || "root"}: ${issue.message}`;
    });

    throw new Error(
      `Projects data validation failed:\n${errors.join("\n")}`
    );
  }

  return result.data;
}

/**
 * Checks if all project IDs are unique.
 * @throws {Error} if duplicate IDs are found
 */
export function validateUniqueIds(projects: Project[]): void {
  const ids = projects.map((p) => p.id);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);

  if (duplicates.length > 0) {
    throw new Error(
      `Duplicate project IDs found: ${[...new Set(duplicates)].join(", ")}`
    );
  }
}
