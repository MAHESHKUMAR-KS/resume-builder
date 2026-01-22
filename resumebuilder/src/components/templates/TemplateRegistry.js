import BaseTemplate from './BaseTemplate';

// Template registry with distinct visual fingerprints
// Each template differs in at least 3 dimensions: header, section order, typography, divider, density
const TEMPLATES = {
  "executive-clean": {
    id: "executive-clean",
    name: "Executive Clean",
    description: "Professional executive template with large name, airy spacing, and bold section titles",
    component: BaseTemplate,
    defaultConfig: {
      headerVariant: 'large-name',
      sectionOrder: 'standard',
      fontPreset: 'sans-serif',
      dividerStyle: 'thick-rule',
      density: 'airy',
      emphasisStyle: 'bold-titles',
      photoPlacement: 'none'
    }
  },
  "tech-compact": {
    id: "tech-compact",
    name: "Tech Compact",
    description: "Dense technical resume with skills-first order, compact spacing, and modern styling",
    component: BaseTemplate,
    defaultConfig: {
      headerVariant: 'medium-title',
      sectionOrder: 'skills-first',
      fontPreset: 'sans-serif',
      dividerStyle: 'thin-rule',
      density: 'compact',
      emphasisStyle: 'bold-titles',
      photoPlacement: 'none'
    }
  },
  "academic-focused": {
    id: "academic-focused",
    name: "Academic Focused",
    description: "Education-first template with serif fonts, coursework emphasis, and balanced spacing",
    component: BaseTemplate,
    defaultConfig: {
      headerVariant: 'left-stacked',
      sectionOrder: 'education-first',
      fontPreset: 'serif-bold',
      dividerStyle: 'title-underline',
      density: 'balanced',
      emphasisStyle: 'italic-companies',
      photoPlacement: 'none'
    }
  },
  "student-modern": {
    id: "student-modern",
    name: "Student Modern",
    description: "Projects-first design for students with lighter typography and spaced sections",
    component: BaseTemplate,
    defaultConfig: {
      headerVariant: 'centered-inline',
      sectionOrder: 'projects-first',
      fontPreset: 'spaced',
      dividerStyle: 'dashed-rule',
      density: 'balanced',
      emphasisStyle: 'uppercase-headers',
      photoPlacement: 'none'
    }
  },
  "creative-professional": {
    id: "creative-professional",
    name: "Creative Professional",
    description: "Modern creative industry template with all-caps headers and unique divider styling",
    component: BaseTemplate,
    defaultConfig: {
      headerVariant: 'medium-title',
      sectionOrder: 'summary-first',
      fontPreset: 'all-caps',
      dividerStyle: 'spaced-section',
      density: 'balanced',
      emphasisStyle: 'small-caps',
      photoPlacement: 'right-block'
    }
  },
  "corporate-standard": {
    id: "corporate-standard",
    name: "Corporate Standard",
    description: "Traditional corporate template with classic header and section organization",
    component: BaseTemplate,
    defaultConfig: {
      headerVariant: 'left-stacked',
      sectionOrder: 'standard',
      fontPreset: 'sans-serif',
      dividerStyle: 'thick-rule',
      density: 'balanced',
      emphasisStyle: 'bold-titles',
      photoPlacement: 'inline-header'
    }
  },
  "minimalist-modern": {
    id: "minimalist-modern",
    name: "Minimalist Modern",
    description: "Ultra-clean design with thin dividers, compact spacing, and centered header",
    component: BaseTemplate,
    defaultConfig: {
      headerVariant: 'centered-inline',
      sectionOrder: 'skills-first',
      fontPreset: 'sans-serif',
      dividerStyle: 'thin-rule',
      density: 'compact',
      emphasisStyle: 'bold-titles',
      photoPlacement: 'none'
    }
  },
  "detailed-professional": {
    id: "detailed-professional",
    name: "Detailed Professional",
    description: "Comprehensive template with all sections, balanced spacing, and traditional styling",
    component: BaseTemplate,
    defaultConfig: {
      headerVariant: 'large-name',
      sectionOrder: 'standard',
      fontPreset: 'serif-bold',
      dividerStyle: 'thick-rule',
      density: 'balanced',
      emphasisStyle: 'italic-companies',
      photoPlacement: 'above-name'
    }
  },
  // Fallback template for error handling
  "classic": {
    id: "classic",
    name: "Classic Professional",
    description: "Default professional template with balanced layout and standard formatting",
    component: BaseTemplate,
    defaultConfig: {
      headerVariant: 'left-stacked',
      sectionOrder: 'standard',
      fontPreset: 'sans-serif',
      dividerStyle: 'thick-rule',
      density: 'balanced',
      emphasisStyle: 'bold-titles',
      photoPlacement: 'none'
    }
  }
};

export default TEMPLATES;