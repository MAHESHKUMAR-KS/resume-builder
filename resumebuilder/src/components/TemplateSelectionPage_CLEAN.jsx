import { useState, useEffect } from 'react';
import { useResume } from '../context/ResumeContext';
import TemplateSelector from './templates/TemplateSelector';
import TEMPLATES from './templates/TemplateRegistry';
import { Suspense } from 'react';

const TemplateSelectionPage = ({ onBack, onSelectTemplate }) => {
  const { resumeData, currentTemplate, updateTemplate, updateTemplateVariant, updateTemplateSelection, updateTemplateVariantDirect } = useResume();
  const [selectedFilters, setSelectedFilters] = useState({
    experienceLevel: '',
    layout: 'ats-safe',
    style: 'professional',
    photo: 'any',
    density: 'any'
  });
  
  const [localTemplateVariants, setLocalTemplateVariants] = useState({});
  const [finalTemplates, setFinalTemplates] = useState([]);
  const [filtersRelaxed, setFiltersRelaxed] = useState(false);
  
  // Initialize template variants from resumeData
  useEffect(() => {
    if (resumeData.templateVariants) {
      setLocalTemplateVariants(resumeData.templateVariants);
    }
  }, [resumeData.templateVariants]);

  // Map new templates to the legacy variant system for UI compatibility
  const templateVariantsConfig = [
    // Executive Clean
    {
      id: 'executive-clean',
      baseId: 'executive-clean',
      name: 'Executive Clean',
      description: TEMPLATES['executive-clean'].description,
      config: TEMPLATES['executive-clean'].defaultConfig,
      variantLabel: 'Professional',
      experienceLevels: ['5-10', '10-plus'],
      isRecommended: resumeData.personal.experienceLevel === '5-10' || resumeData.personal.experienceLevel === '10-plus'
    },
    // Tech Compact
    {
      id: 'tech-compact',
      baseId: 'tech-compact',
      name: 'Tech Compact',
      description: TEMPLATES['tech-compact'].description,
      config: TEMPLATES['tech-compact'].defaultConfig,
      variantLabel: 'Technical',
      experienceLevels: ['no-experience', 'less-than-3', '3-5'],
      isRecommended: resumeData.personal.experienceLevel === 'less-than-3' || resumeData.personal.experienceLevel === '3-5'
    },
    // Academic Focused
    {
      id: 'academic-focused',
      baseId: 'academic-focused',
      name: 'Academic Focused',
      description: TEMPLATES['academic-focused'].description,
      config: TEMPLATES['academic-focused'].defaultConfig,
      variantLabel: 'Academic',
      experienceLevels: ['no-experience', 'less-than-3'],
      isRecommended: resumeData.personal.isStudent || resumeData.personal.experienceLevel === 'no-experience'
    },
    // Student Modern
    {
      id: 'student-modern',
      baseId: 'student-modern',
      name: 'Student Modern',
      description: TEMPLATES['student-modern'].description,
      config: TEMPLATES['student-modern'].defaultConfig,
      variantLabel: 'Student',
      experienceLevels: ['no-experience', 'less-than-3'],
      isRecommended: resumeData.personal.isStudent
    },
    // Creative Professional
    {
      id: 'creative-professional',
      baseId: 'creative-professional',
      name: 'Creative Professional',
      description: TEMPLATES['creative-professional'].description,
      config: TEMPLATES['creative-professional'].defaultConfig,
      variantLabel: 'Creative',
      experienceLevels: ['all', 'less-than-3', '3-5'],
      isRecommended: false
    },
    // Corporate Standard
    {
      id: 'corporate-standard',
      baseId: 'corporate-standard',
      name: 'Corporate Standard',
      description: TEMPLATES['corporate-standard'].description,
      config: TEMPLATES['corporate-standard'].defaultConfig,
      variantLabel: 'Corporate',
      experienceLevels: ['all', '3-5', '5-10'],
      isRecommended: resumeData.personal.experienceLevel === '3-5' || resumeData.personal.experienceLevel === '5-10'
    },
    // Minimalist Modern
    {
      id: 'minimalist-modern',
      baseId: 'minimalist-modern',
      name: 'Minimalist Modern',
      description: TEMPLATES['minimalist-modern'].description,
      config: TEMPLATES['minimalist-modern'].defaultConfig,
      variantLabel: 'Minimal',
      experienceLevels: ['all', 'less-than-3', '3-5'],
      isRecommended: false
    },
    // Detailed Professional
    {
      id: 'detailed-professional',
      baseId: 'detailed-professional',
      name: 'Detailed Professional',
      description: TEMPLATES['detailed-professional'].description,
      config: TEMPLATES['detailed-professional'].defaultConfig,
      variantLabel: 'Detailed',
      experienceLevels: ['all', '5-10', '10-plus'],
      isRecommended: resumeData.personal.experienceLevel === '10-plus'
    }
  ];

  const experienceLevels = [
    { id: 'all', label: 'All Levels' },
    { id: 'no-experience', label: 'No Experience' },
    { id: 'less-than-3', label: 'Less than 3 Years' },
    { id: '3-5', label: '3-5 Years' },
    { id: '5-10', label: '5-10 Years' },
    { id: '10-plus', label: '10+ Years' }
  ];

  const layouts = [
    { id: 'ats-safe', label: 'ATS Safe' },
    { id: 'one-column', label: 'One Column Only' }
  ];

  const styles = [
    { id: 'professional', label: 'Professional' },
    { id: 'minimal', label: 'Minimal' }
  ];

  const photos = [
    { id: 'any', label: 'Any Photo' },
    { id: 'with', label: 'With Photo' },
    { id: 'without', label: 'Without Photo' }
  ];

  const densities = [
    { id: 'compact', label: 'Compact' },
    { id: 'relaxed', label: 'Relaxed' }
  ];

  // Calculate template scores and rankings
  useEffect(() => {
    const scoredTemplates = templateVariantsConfig.map(template => {
      let score = 0;
      let matchDetails = [];
      
      // Experience Level Matching (High Priority - 3 points)
      const matchesExperience = !selectedFilters.experienceLevel || 
        selectedFilters.experienceLevel === 'all' || 
        template.experienceLevels.includes(selectedFilters.experienceLevel) ||
        template.experienceLevels.includes('all');
      
      if (matchesExperience && selectedFilters.experienceLevel && selectedFilters.experienceLevel !== 'all') {
        score += 3;
        matchDetails.push('experience');
      }
      
      // Layout Matching (Always matches - ATS safe) (1 point)
      const matchesLayout = !selectedFilters.layout || selectedFilters.layout === 'ats-safe' || selectedFilters.layout === 'one-column';
      if (matchesLayout) score += 1;
      
      // Style Matching (Medium Priority - 2 points)
      const isProfessionalStyle = template.name.includes('Modern') || template.name.includes('Corporate') || template.name.includes('Executive');
      const isMinimalStyle = template.name.includes('Skills') || template.name.includes('Academic') || template.name.includes('Minimalist') || template.name.includes('Student');
      const isCreativeStyle = template.name.includes('Creative');
      
      let matchesStyle = false;
      if (!selectedFilters.style || selectedFilters.style === 'professional') {
        matchesStyle = isProfessionalStyle || isCreativeStyle;
      } else if (selectedFilters.style === 'minimal') {
        matchesStyle = isMinimalStyle;
      }
      
      if (matchesStyle && selectedFilters.style) {
        score += 2;
        matchDetails.push('style');
      }
      
      // Photo Matching (Low Priority - 1 point)
      const currentVariant = localTemplateVariants[template.id] || {};
      const hasPhoto = currentVariant.showPhoto === true;
      
      const matchesPhoto = !selectedFilters.photo || 
        selectedFilters.photo === 'any' ||
        selectedFilters.photo === 'with' && hasPhoto ||
        selectedFilters.photo === 'without' && !hasPhoto;
      
      if (matchesPhoto && selectedFilters.photo && selectedFilters.photo !== 'any') {
        score += 1;
        matchDetails.push('photo');
      }
      
      // Density Matching (Lowest Priority - 1 point)
      const isCompact = template.config.density === 'compact' || template.config.spacing === 'compact';
      const isRelaxed = template.config.density === 'airy' || template.config.spacing === 'spacious';
      
      const matchesDensity = !selectedFilters.density || 
        selectedFilters.density === 'any' ||
        selectedFilters.density === 'compact' && isCompact ||
        selectedFilters.density === 'relaxed' && isRelaxed;
      
      if (matchesDensity && selectedFilters.density && selectedFilters.density !== 'any') {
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
        isRecommended: score >= 5,
        matchesExperience,
        matchesLayout,
        matchesStyle,
        matchesPhoto,
        matchesDensity
      };
    });

    // Sort by score (highest first)
    const sortedTemplates = [...scoredTemplates].sort((a, b) => b.score - a.score);
    
    // Apply fallback logic
    let newFinalTemplates = sortedTemplates;
    let shouldRelax = false;
    
    if (sortedTemplates.length < 6) {
      // Relax density and photo filters to show more templates
      newFinalTemplates = scoredTemplates
        .map(template => ({
          ...template,
          score: template.score + (template.matchesExperience ? 3 : 0) + (template.matchesStyle ? 2 : 0) + 2
        }))
        .sort((a, b) => b.score - a.score);
      
      shouldRelax = true;
    }
    
    setFinalTemplates(newFinalTemplates);
    setFiltersRelaxed(shouldRelax);
  }, [templateVariantsConfig, selectedFilters, localTemplateVariants, resumeData]);

  // Ensure minimum of 8 templates visible
  const filteredTemplates = finalTemplates.length >= 8 ? 
    finalTemplates.slice(0, Math.max(8, finalTemplates.length)) : 
    [...finalTemplates, ...templateVariantsConfig
      .filter(t => !finalTemplates.find(ft => ft.id === t.id))
      .slice(0, 8 - finalTemplates.length)]
      .sort((a, b) => b.score - a.score);

  const handleFilterChange = (filterType, value) => {
    setSelectedFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  const handleTemplateSelect = (templateId) => {
    const baseId = templateId.split('-')[0];
    updateTemplate(baseId);
    
    const selectedVariant = templateVariantsConfig.find(v => v.id === templateId);
    if (selectedVariant && selectedVariant.config) {
      Object.entries(selectedVariant.config).forEach(([key, value]) => {
        updateTemplateVariant(baseId, key, value);
      });
    }
    onSelectTemplate(baseId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Choose Your Template</h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">Select from our professionally designed templates to create your perfect resume</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Sidebar - Filters */}
          <div className="lg:w-1/4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={onBack}
                className="flex items-center text-gray-600 hover:text-gray-800 transition-colors text-sm font-medium"
              >
                ← Back
              </button>
              <button
                onClick={() => setSelectedFilters({
                  experienceLevel: '',
                  layout: 'ats-safe',
                  style: 'professional',
                  photo: 'any',
                  density: 'any'
                })}
                className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
              >
                Clear All
              </button>
            </div>
            <h2 className="text-xl font-semibold text-gray-800 mb-6">Filter Templates</h2>
            
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-gray-700 mb-3 text-sm uppercase tracking-wide">Experience Level</h3>
                <div className="flex flex-wrap gap-2">
                  {experienceLevels.map(level => (
                    <button
                      key={level.id}
                      type="button"
                      onClick={() => handleFilterChange('experienceLevel', level.id)}
                      className={`px-3 py-2 text-xs rounded-full transition-colors ${
                        selectedFilters.experienceLevel === level.id
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {level.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-700 mb-3 text-sm uppercase tracking-wide">Layout</h3>
                <div className="flex flex-wrap gap-2">
                  {layouts.map(layout => (
                    <button
                      key={layout.id}
                      type="button"
                      onClick={() => handleFilterChange('layout', layout.id)}
                      className={`px-3 py-2 text-xs rounded-full transition-colors ${
                        selectedFilters.layout === layout.id
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {layout.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-700 mb-3 text-sm uppercase tracking-wide">Style</h3>
                <div className="flex flex-wrap gap-2">
                  {styles.map(style => (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => handleFilterChange('style', style.id)}
                      className={`px-3 py-2 text-xs rounded-full transition-colors ${
                        selectedFilters.style === style.id
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {style.label}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-gray-700 mb-3 text-sm uppercase tracking-wide">Photo</h3>
                <div className="flex flex-wrap gap-2">
                  {photos.map(photo => (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => handleFilterChange('photo', photo.id)}
                      className={`px-3 py-2 text-xs rounded-full transition-colors ${
                        selectedFilters.photo === photo.id
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {photo.label}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-gray-700 mb-3 text-sm uppercase tracking-wide">Density</h3>
                <div className="flex flex-wrap gap-2">
                  {densities.map(density => (
                    <button
                      key={density.id}
                      type="button"
                      onClick={() => handleFilterChange('density', density.id)}
                      className={`px-3 py-2 text-xs rounded-full transition-colors ${
                        selectedFilters.density === density.id
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {density.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Main Area - Template Cards */}
          <div className="lg:w-3/4">
            <div className="mb-6 flex justify-between items-center">
              <p className="text-gray-600 text-sm">
                Showing {filteredTemplates.length} of {templateVariantsConfig.length} ATS-safe templates
                {filtersRelaxed && (
                  <span className="ml-2 text-orange-600 text-xs">
                    • Showing best matches. Some filters relaxed.
                  </span>
                )}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
              {filteredTemplates.map(template => {
                const variant = localTemplateVariants[template.id] || {};
                return (
                <div key={template.id} className="flex flex-col min-h-[520px] rounded-xl border border-slate-200 bg-white shadow-sm">
                  <div className="p-5 h-full flex flex-col">
                    {/* Preview wrapper */}
                    <div className="mb-3 p-2 bg-gray-50 rounded border border-gray-200 flex-1">
                      <div className="h-[260px] w-full flex items-center justify-center overflow-hidden bg-slate-50 rounded-md">
                        <div className="origin-top scale-[0.23] w-[794px] h-[1123px]">
                          <Suspense fallback={<div className="text-xs text-center py-8 text-gray-500">Loading preview...</div>}>
                            <div className="max-w-[210mm] bg-white text-black text-xs">
                              <TemplateSelector 
                                currentTemplateId={template.baseId}
                                templateVariants={{...template.config, ...localTemplateVariants[template.baseId]}}
                                mockData={true}
                              />
                            </div>
                          </Suspense>
                        </div>
                      </div>
                    </div>
                    
                    {/* Template name + description */}
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="flex justify-between items-start mb-1">
                          <h3 className="text-lg font-semibold text-gray-800 flex-1">{template.name}</h3>
                          <span className="inline-block px-2 py-1 text-[10px] font-medium bg-blue-100 text-blue-800 rounded-full ml-2">{template.variantLabel}</span>
                        </div>
                        <p className="text-gray-600 text-xs">{template.description}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        {template.isRecommended && (
                          <span className="px-2 py-1 bg-gradient-to-r from-green-400 to-green-500 text-white text-xs font-medium rounded-full shadow-sm">
                            Recommended
                          </span>
                        )}
                        {!template.matchesFilters && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-500 text-xs font-medium rounded-full">
                            Less Relevant
                          </span>
                        )}
                      </div>
                    </div>
                    
                    {/* Badges (ATS Safe, Single Column, etc.) */}
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      <span className="px-2.5 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full border border-green-200">
                        ATS Safe
                      </span>
                      <span className="px-2.5 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full border border-blue-200">
                        Single Column
                      </span>
                      <span className="px-2.5 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded-full border border-purple-200">
                        {template.name.includes('Modern') ? 'Professional' : 
                         template.name.includes('Skills') ? 'Tech-Focused' : 
                         template.name.includes('Academic') ? 'Entry-Level' : 'Universal'}
                      </span>
                      <span className="px-2.5 py-1 bg-indigo-100 text-indigo-700 text-xs font-medium rounded-full border border-indigo-200">
                        {template.variantLabel}
                      </span>
                      <span className="px-2.5 py-1 bg-yellow-100 text-yellow-700 text-xs font-medium rounded-full border border-yellow-200">
                        Photo: {template.config.showPhoto ? 'On' : 'Off'}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 text-center mt-1 mb-3">
                      More variants available after selection
                    </div>
                    
                    {/* CTA button */}
                    <button
                      onClick={() => handleTemplateSelect(template.id)}
                      className={`w-full py-2.5 px-3 rounded-lg font-medium transition-all ${
                        currentTemplate === template.baseId
                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                          : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                      }`}
                    >
                      {currentTemplate === template.baseId ? 'Selected' : 'Use Template'}
                    </button>
                  </div>
                </div>
                )})}
            </div>
          </div>
        </div>
        
        {/* Trust Messaging */}
        <div className="mt-10 text-center">
          <p className="text-gray-700 text-sm max-w-2xl mx-auto font-medium">
            All templates are single-column and optimized for ATS systems.
          </p>
          <p className="text-gray-600 text-xs max-w-2xl mx-auto mt-2">
            All templates are ATS-safe, single-column layouts with configurable variants.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TemplateSelectionPage;