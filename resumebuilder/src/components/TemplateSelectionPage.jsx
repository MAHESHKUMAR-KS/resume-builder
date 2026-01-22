import { useState, useEffect, useMemo } from 'react';
import { useResume } from '../context/ResumeContext';
import TemplateSelector from './templates/TemplateSelector';
import { generateExpandedTemplateList, scoreTemplateVariant, applyFallbackLogic } from './templates/TemplateVariants';
import { Suspense } from 'react';

const TemplateSelectionPage = ({ onBack, onSelectTemplate }) => {
  const { resumeData, currentTemplate, updateTemplate, updateTemplateVariant } = useResume();
  
  // Memoize user data to prevent unnecessary re-renders
  const userData = useMemo(() => ({
    experienceLevel: resumeData.personal?.experienceLevel,
    isStudent: resumeData.personal?.isStudent
  }), [resumeData.personal?.experienceLevel, resumeData.personal?.isStudent]);
  
  const [selectedFilters, setSelectedFilters] = useState({
    experienceLevel: '',
    layout: 'ats-safe',
    style: 'professional',
    photo: 'any',
    density: 'any'
  });
  
  const [finalTemplates, setFinalTemplates] = useState([]);
  const [filtersRelaxed, setFiltersRelaxed] = useState(false);
  const [allTemplatesCount, setAllTemplatesCount] = useState(0);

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
    { id: 'any', label: 'Any Density' },
    { id: 'compact', label: 'Compact' },
    { id: 'balanced', label: 'Standard' },
    { id: 'airy', label: 'Relaxed' }
  ];

  // Calculate template scores and rankings - simplified dependencies
  useEffect(() => {
    // Generate expanded template list
    const expandedTemplates = generateExpandedTemplateList(userData);
    
    setAllTemplatesCount(expandedTemplates.length);
    
    // Score each template variant
    const scoredTemplates = expandedTemplates.map(template => 
      scoreTemplateVariant(template, selectedFilters, userData)
    );

    // Sort by score (highest first)
    const sortedTemplates = [...scoredTemplates].sort((a, b) => b.score - a.score);
    
    // Apply fallback logic for minimum visibility
    const { templates, filtersRelaxed: relaxed } = applyFallbackLogic(
      sortedTemplates, 
      scoredTemplates, 
      selectedFilters
    );
    
    setFinalTemplates(templates);
    setFiltersRelaxed(relaxed);
  }, [
    selectedFilters.experienceLevel,
    selectedFilters.layout,
    selectedFilters.style,
    selectedFilters.photo,
    selectedFilters.density,
    userData.experienceLevel,
    userData.isStudent
  ]);

  const handleFilterChange = (filterType, value) => {
    setSelectedFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  const handleTemplateSelect = (templateId) => {
    // Extract the base template ID from the variant ID
    const baseId = templateId.split('-')[0];
    updateTemplate(baseId);
    
    // Update template variant with the specific config for this variant
    const selectedVariant = finalTemplates.find(v => v.id === templateId);
    if (selectedVariant && selectedVariant.config) {
      Object.entries(selectedVariant.config).forEach(([key, value]) => {
        updateTemplateVariant(baseId, key, value);
      });
    }
    onSelectTemplate(baseId);
  };

  // Get relevance label for template
  const getRelevanceLabel = (template) => {
    if (template.isRecommended) return 'Recommended';
    if (template.matchesFilters) return 'Good Fit';
    return 'Less Relevant';
  };

  // Get variant badges for template
  const getVariantBadges = (template) => {
    const badges = [];
    
    // Density badge
    if (template.config.density) {
      const densityLabels = {
        'compact': 'Compact',
        'balanced': 'Standard', 
        'airy': 'Relaxed'
      };
      badges.push(densityLabels[template.config.density] || template.config.density);
    }
    
    // Photo badge
    if (template.config.photoPlacement && template.config.photoPlacement !== 'none') {
      const photoLabels = {
        'inline-header': 'Inline Photo',
        'above-name': 'Above Name',
        'right-block': 'Right Photo'
      };
      badges.push(photoLabels[template.config.photoPlacement] || 'Photo');
    }
    
    // Header alignment badge
    if (template.config.headerVariant) {
      const headerLabels = {
        'left-stacked': 'Left Aligned',
        'centered-inline': 'Centered',
        'large-name': 'Large Name',
        'medium-title': 'Medium Title'
      };
      badges.push(headerLabels[template.config.headerVariant] || 'Custom Header');
    }
    
    return badges;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Choose Your Template</h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Select from {allTemplatesCount} professionally designed variants to create your perfect resume
          </p>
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
                Showing {finalTemplates.length} of {allTemplatesCount} ATS-safe templates
                {filtersRelaxed && (
                  <span className="ml-2 text-orange-600 text-xs">
                    • Showing best matches. Some filters relaxed.
                  </span>
                )}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
              {finalTemplates.map(template => {
                const relevanceLabel = getRelevanceLabel(template);
                const variantBadges = getVariantBadges(template);
                
                return (
                <div key={template.id} className="flex flex-col min-h-[520px] rounded-xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow">
                  <div className="p-5 h-full flex flex-col">
                    {/* Preview wrapper */}
                    <div className="mb-3 p-2 bg-gray-50 rounded border border-gray-200 flex-1">
                      <div className="h-[260px] w-full flex items-center justify-center overflow-hidden bg-slate-50 rounded-md">
                        <div className="origin-top scale-[0.23] w-[794px] h-[1123px]">
                          <Suspense fallback={<div className="text-xs text-center py-8 text-gray-500">Loading preview...</div>}>
                            <div className="max-w-[210mm] bg-white text-black text-xs">
                              <TemplateSelector 
                                currentTemplateId={template.baseId}
                                templateVariants={template.config}
                                mockData={true}
                              />
                            </div>
                          </Suspense>
                        </div>
                      </div>
                    </div>
                    
                    {/* Template name + description */}
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-800 mb-1">{template.name}</h3>
                        <p className="text-gray-600 text-xs">{template.description}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1 ml-2">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          template.isRecommended 
                            ? 'bg-gradient-to-r from-green-400 to-green-500 text-white shadow-sm'
                            : template.matchesFilters
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-500'
                        }`}>
                          {relevanceLabel}
                        </span>
                      </div>
                    </div>
                    
                    {/* Variant badges */}
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {variantBadges.map((badge, index) => (
                        <span 
                          key={index}
                          className="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs font-medium rounded-full border border-indigo-200"
                        >
                          {badge}
                        </span>
                      ))}
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full border border-green-200">
                        ATS Safe
                      </span>
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full border border-blue-200">
                        Single Column
                      </span>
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
            {allTemplatesCount} unique variants generated from {Object.keys(generateExpandedTemplateList(userData)).length} base templates. 
            Each variant offers distinct visual styling while maintaining ATS compatibility.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TemplateSelectionPage;