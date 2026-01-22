// Template variant generator - expands base templates into individual variant cards
import TEMPLATES from './TemplateRegistry';

// Variant configuration options
const VARIANT_OPTIONS = {
  density: [
    { key: 'compact', label: 'Compact', description: 'Tight spacing for dense content' },
    { key: 'balanced', label: 'Standard', description: 'Professional balanced spacing' },
    { key: 'airy', label: 'Relaxed', description: 'Generous spacing for executive feel' }
  ],
  headerAlignment: [
    { key: 'left-stacked', label: 'Left Aligned', description: 'Traditional left-aligned header' },
    { key: 'centered-inline', label: 'Centered', description: 'Centered name with inline contact' }
  ],
  photoOption: [
    { key: 'none', label: 'No Photo', description: 'Clean layout without photo' },
    { key: 'inline-header', label: 'Inline Photo', description: 'Photo beside header content' },
    { key: 'above-name', label: 'Above Name', description: 'Photo positioned above the name' },
    { key: 'right-block', label: 'Right Block', description: 'Photo in right-aligned block' }
  ],
  sectionOrder: [
    { key: 'standard', label: 'Standard', description: 'Summary → Experience → Skills → Projects → Education' },
    { key: 'skills-first', label: 'Skills First', description: 'Skills → Summary → Experience → Projects → Education' },
    { key: 'projects-first', label: 'Projects First', description: 'Projects → Summary → Experience → Skills → Education' },
    { key: 'education-first', label: 'Education First', description: 'Education → Summary → Experience → Skills → Projects' }
  ]
};

// Generate all possible variant combinations for a template
const generateTemplateVariants = (templateId, template) => {
  const baseVariants = [];
  
  // Generate combinations of key dimensions
  VARIANT_OPTIONS.density.forEach(density => {
    VARIANT_OPTIONS.headerAlignment.forEach(header => {
      VARIANT_OPTIONS.photoOption.forEach(photo => {
        // Skip impossible combinations
        if (template.defaultConfig.photoPlacement !== 'none' && photo.key === 'none') return;
        if (template.defaultConfig.photoPlacement === 'none' && photo.key !== 'none') return;
        
        const variantId = `${templateId}-${density.key}-${header.key}-${photo.key}`;
        const variantName = `${template.name} – ${density.label}${photo.key !== 'none' ? ` (${photo.label})` : ''}`;
        
        baseVariants.push({
          id: variantId,
          baseId: templateId,
          name: variantName,
          description: template.description,
          variantLabel: `${density.label}${photo.key !== 'none' ? `, ${photo.label}` : ''}`,
          config: {
            ...template.defaultConfig,
            density: density.key,
            headerVariant: header.key,
            photoPlacement: photo.key,
            // Maintain original section order but allow override
            sectionOrder: template.defaultConfig.sectionOrder
          },
          experienceLevels: ['all', 'no-experience', 'less-than-3', '3-5', '5-10', '10-plus'],
          isRecommended: false,
          variantDetails: {
            density: density,
            header: header,
            photo: photo
          }
        });
      });
    });
  });
  
  return baseVariants;
};

// Generate expanded template list with all variants
export const generateExpandedTemplateList = (userData = {}) => {
  const expandedTemplates = [];
  
  Object.keys(TEMPLATES).forEach(templateId => {
    const template = TEMPLATES[templateId];
    const variants = generateTemplateVariants(templateId, template);
    
    variants.forEach(variant => {
      // Set recommendation based on user data
      if (userData.experienceLevel) {
        const exp = userData.experienceLevel;
        if (templateId.includes('executive') && (exp === '5-10' || exp === '10-plus')) {
          variant.isRecommended = true;
        } else if (templateId.includes('tech') && (exp === 'less-than-3' || exp === '3-5')) {
          variant.isRecommended = true;
        } else if (templateId.includes('academic') && (exp === 'no-experience' || exp === 'less-than-3')) {
          variant.isRecommended = true;
        } else if (templateId.includes('student') && userData.isStudent) {
          variant.isRecommended = true;
        }
      }
      
      expandedTemplates.push(variant);
    });
  });
  
  return expandedTemplates;
};

// Get scoring for template relevance
export const scoreTemplateVariant = (template, filters, userData = {}) => {
  let score = 0;
  let matchDetails = [];
  
  // Experience Level Matching (High Priority - 3 points)
  const matchesExperience = !filters.experienceLevel || 
    filters.experienceLevel === 'all' || 
    template.experienceLevels.includes(filters.experienceLevel) ||
    template.experienceLevels.includes('all');
  
  if (matchesExperience && filters.experienceLevel && filters.experienceLevel !== 'all') {
    score += 3;
    matchDetails.push('experience');
  }
  
  // Layout Matching (Always matches - ATS safe) (1 point)
  const matchesLayout = !filters.layout || filters.layout === 'ats-safe' || filters.layout === 'one-column';
  if (matchesLayout) score += 1;
  
  // Style Matching (Medium Priority - 2 points)
  const isProfessionalStyle = template.name.includes('Modern') || template.name.includes('Corporate') || template.name.includes('Executive');
  const isMinimalStyle = template.name.includes('Skills') || template.name.includes('Academic') || template.name.includes('Minimalist') || template.name.includes('Student');
  const isCreativeStyle = template.name.includes('Creative');
  
  let matchesStyle = false;
  if (!filters.style || filters.style === 'professional') {
    matchesStyle = isProfessionalStyle || isCreativeStyle;
  } else if (filters.style === 'minimal') {
    matchesStyle = isMinimalStyle;
  }
  
  if (matchesStyle && filters.style) {
    score += 2;
    matchDetails.push('style');
  }
  
  // Photo Matching (Low Priority - 1 point)
  const hasPhoto = template.config.photoPlacement !== 'none';
  const matchesPhoto = !filters.photo || 
    filters.photo === 'any' ||
    filters.photo === 'with' && hasPhoto ||
    filters.photo === 'without' && !hasPhoto;
  
  if (matchesPhoto && filters.photo && filters.photo !== 'any') {
    score += 1;
    matchDetails.push('photo');
  }
  
  // Density Matching (Lowest Priority - 1 point)
  const matchesDensity = !filters.density || 
    filters.density === 'any' ||
    filters.density === template.config.density;
  
  if (matchesDensity && filters.density && filters.density !== 'any') {
    score += 1;
    matchDetails.push('density');
  }
  
  // Base score for all templates (ensures minimum visibility)
  score += 2;
  
  return {
    ...template,
    score: score,
    matchDetails: matchDetails,
    matchesFilters: score >= 4,
    isRecommended: template.isRecommended || score >= 5
  };
};

// Apply fallback logic for minimum template visibility
export const applyFallbackLogic = (sortedTemplates, scoredTemplates, filters) => {
  let finalTemplates = sortedTemplates;
  let relaxed = false;
  
  if (sortedTemplates.length < 15) { // Lower threshold for expanded list
    // Relax density and photo filters to show more templates
    const relaxedFilters = {
      ...filters,
      density: 'any',
      photo: 'any'
    };
    
    finalTemplates = scoredTemplates
      .map(template => ({
        ...template,
        score: template.score + (template.matchesExperience ? 3 : 0) + (template.matchesStyle ? 2 : 0) + 2
      }))
      .sort((a, b) => b.score - a.score);
    
    relaxed = true;
  }
  
  // Ensure minimum of 30 templates visible
  const minVisible = 30;
  if (finalTemplates.length < minVisible) {
    const additionalTemplates = scoredTemplates
      .filter(t => !finalTemplates.find(ft => ft.id === t.id))
      .slice(0, minVisible - finalTemplates.length)
      .map(t => ({ ...t, score: 2 })); // Base score for additional templates
    
    finalTemplates = [...finalTemplates, ...additionalTemplates]
      .sort((a, b) => b.score - a.score);
  }
  
  return {
    templates: finalTemplates.slice(0, Math.max(minVisible, finalTemplates.length)),
    filtersRelaxed: relaxed
  };
};

export default {
  generateExpandedTemplateList,
  scoreTemplateVariant,
  applyFallbackLogic,
  VARIANT_OPTIONS
};