import React from 'react';
import { useResume } from '../../context/ResumeContext';
import ResumeCanvas from './ResumeCanvas';

const BaseTemplate = ({ 
  // Core visual dimensions
  headerVariant = 'left-stacked',     // left-stacked, centered-inline, large-name, medium-title
  sectionOrder = 'standard',          // standard, skills-first, projects-first, education-first, summary-first
  fontPreset = 'sans-serif',          // sans-serif, serif-bold, all-caps, spaced
  dividerStyle = 'thick-rule',        // thick-rule, thin-rule, dashed-rule, spaced-section, title-underline
  density = 'balanced',               // compact, balanced, airy
  emphasisStyle = 'bold-titles',      // bold-titles, italic-companies, uppercase-headers, small-caps
  photoPlacement = 'none',            // none, inline-header, above-name, right-block
  
  // Legacy props for backward compatibility
  variant = 'classic', 
  spacing = 'normal',
  experienceLevel = 'any',
  educationFirst = false,
  skillsFirst = false,
  showPhoto = false,
  headerAlignment = 'left',
  experiencePriority = false,
  enhancedSkillsDisplay = false
}) => {
  const { resumeData } = useResume();
  
  // Density mapping
  const getDensityClass = () => {
    switch(density) {
      case 'compact':
        return 'mb-3';
      case 'airy':
        return 'mb-8';
      case 'balanced':
      default:
        return 'mb-5';
    }
  };
  
  // Legacy spacing for backward compatibility
  const getSpacingClass = () => {
    if (density !== 'balanced') return getDensityClass();
    
    switch(spacing) {
      case 'compact':
        return 'mb-4';
      case 'spacious':
        return 'mb-8';
      default:
        switch(variant) {
          case 'modern':
            return 'mb-6';
          case 'skills':
            return 'mb-3';
          case 'academic':
            return 'mb-6';
          case 'classic':
            return 'mb-6';
          default:
            return 'mb-6';
        }
    }
  };
  
  // Header variant styles
  const getHeaderVariantStyles = () => {
    switch(headerVariant) {
      case 'centered-inline':
        return {
          container: 'items-center text-center gap-2',
          name: 'text-[24px] font-bold mb-1',
          title: 'text-[13px] italic mb-1',
          contact: 'text-[11px]'
        };
      case 'large-name':
        return {
          container: 'items-start gap-3',
          name: 'text-[26px] font-bold mb-1',
          title: 'text-[12px] italic mb-2',
          contact: 'text-[11px]'
        };
      case 'medium-title':
        return {
          container: 'items-start gap-3',
          name: 'text-[20px] font-bold mb-1',
          title: 'text-[14px] font-semibold italic mb-2',
          contact: 'text-[11px]'
        };
      case 'left-stacked':
      default:
        return {
          container: 'items-start gap-4',
          name: 'text-[22px] font-bold mb-1',
          title: 'text-[12px] italic mb-2',
          contact: 'text-[11px]'
        };
    }
  };
  
  // Divider styles
  const getDividerStyle = () => {
    switch(dividerStyle) {
      case 'thin-rule':
        return 'border-b border-gray-300';
      case 'dashed-rule':
        return 'border-b border-dashed border-gray-400';
      case 'spaced-section':
        return '';
      case 'title-underline':
        return 'pb-1 border-b border-black w-fit';
      case 'thick-rule':
      default:
        return 'border-b-2 border-black';
    }
  };
  
  // Emphasis styles
  const getEmphasisStyle = () => {
    switch(emphasisStyle) {
      case 'italic-companies':
        return { jobTitle: 'font-bold', company: 'italic', dates: 'text-gray-600' };
      case 'uppercase-headers':
        return { sectionHeader: 'uppercase tracking-wider' };
      case 'small-caps':
        return { sectionHeader: 'font-variant-small-caps' };
      case 'bold-titles':
      default:
        return { jobTitle: 'font-bold', company: 'font-medium', dates: '' };
    }
  };
  
  // Font presets
  const getFontClasses = () => {
    switch(fontPreset) {
      case 'serif-bold':
        return 'font-serif';
      case 'all-caps':
        return 'font-sans uppercase';
      case 'spaced':
        return 'font-sans tracking-wide';
      case 'sans-serif':
      default:
        return 'font-sans';
    }
  };
  
  // Section header styles combining divider and emphasis
  const getHeaderStyle = () => {
    const divider = getDividerStyle();
    const emphasis = getEmphasisStyle();
    const baseClass = 'text-[14px] font-bold mb-3';
    
    return `${baseClass} ${divider} ${emphasis.sectionHeader || ''}`;
  };
  
  // Skill display with emphasis style
  const renderSkills = () => {
    if (resumeData.skills.length === 0) return null;
    
    const spacingClass = getSpacingClass();
    const headerClass = getHeaderStyle();
    const emphasis = getEmphasisStyle();
    
    const isSkillsFirst = variant === 'skills' || skillsFirst || sectionOrder.includes('skills');
    
    if (isSkillsFirst) {
      return (
        <div className={spacingClass}>
          <h4 className={headerClass}>SKILLS</h4>
          <p className="text-sm">
            {resumeData.skills.join(', ')}
          </p>
        </div>
      );
    } else {
      return (
        <div className={spacingClass}>
          <h4 className={headerClass}>SKILLS</h4>
          <div className="flex flex-wrap gap-2">
            {resumeData.skills.map((skill, index) => (
              <span 
                key={index} 
                className={`px-2 py-1 text-sm ${emphasis.skillTag || 'border border-black'}`}
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      );
    }
  };
  
  // Interest display
  const renderInterests = () => {
    if (resumeData.interests.length === 0) return null;
    
    const spacingClass = getSpacingClass();
    const headerClass = getHeaderStyle();
    
    const isCompact = variant === 'skills' || density === 'compact';
    
    if (isCompact) {
      return (
        <div className={spacingClass}>
          <h4 className={headerClass}>AREA OF INTEREST</h4>
          <p className="text-sm">
            {resumeData.interests.join(', ')}
          </p>
        </div>
      );
    } else {
      return (
        <div className={spacingClass}>
          <h4 className={headerClass}>AREA OF INTEREST</h4>
          <div className="flex flex-wrap gap-2">
            {resumeData.interests.map((interest, index) => (
              <span 
                key={index} 
                className="px-2 py-1 border border-black text-[11px]"
                style={{ lineHeight: '1.4' }}
              >
                {interest}
              </span>
            ))}
          </div>
        </div>
      );
    }
  };
  
  // Font family (now uses fontPreset)
  const getFontFamily = () => {
    return getFontClasses();
  };
  
  // Section ordering system
  const getSectionOrder = () => {
    switch(sectionOrder) {
      case 'skills-first':
        return ['skills', 'summary', 'experience', 'projects', 'education', 'achievements', 'leadership', 'interests', 'languages'];
      case 'projects-first':
        return ['projects', 'summary', 'experience', 'skills', 'education', 'achievements', 'leadership', 'interests', 'languages'];
      case 'education-first':
        return ['education', 'summary', 'experience', 'skills', 'projects', 'achievements', 'leadership', 'interests', 'languages'];
      case 'summary-first':
        return ['summary', 'experience', 'skills', 'projects', 'education', 'achievements', 'leadership', 'interests', 'languages'];
      case 'standard':
      default:
        return ['summary', 'experience', 'skills', 'projects', 'education', 'achievements', 'leadership', 'interests', 'languages'];
    }
  };
  
  // Render individual sections
  const renderSection = (sectionType) => {
    const spacingClass = getSpacingClass();
    const headerClass = getHeaderStyle();
    const emphasis = getEmphasisStyle();
    
    switch(sectionType) {
      case 'summary':
        if (!resumeData.summary) return null;
        return (
          <div key="summary" className={spacingClass}>
            <h4 className={headerClass}>SUMMARY</h4>
            <p className="text-[11px]" style={{ lineHeight: '1.4' }}>{resumeData.summary}</p>
          </div>
        );
        
      case 'experience':
        if (resumeData.experience.filter(exp => exp.company || exp.jobTitle).length === 0) return null;
        return (
          <div key="experience" className={spacingClass}>
            <h4 className={headerClass}>EXPERIENCE</h4>
            {resumeData.experience.filter(exp => exp.company || exp.jobTitle).map((exp, index) => (
              <div key={index} className="mb-4">
                <div className="flex justify-between mb-1" style={{ lineHeight: '1.4' }}>
                  <h5 className={emphasis.jobTitle || 'font-bold text-[12px]'}>{exp.jobTitle || 'Job Title'}</h5>
                  <span className={emphasis.dates || 'text-[11px]'}>{exp.startDate || ''} - {exp.endDate || 'Present'}</span>
                </div>
                <p className={emphasis.company || 'font-medium text-[12px] mb-1'}>{exp.company || 'Company'}</p>
                <p className="text-[11px]" style={{ lineHeight: '1.4' }}>{exp.description || 'Description of responsibilities and achievements...'}</p>
              </div>
            ))}
          </div>
        );
        
      case 'skills':
        return renderSkills();
        
      case 'projects':
        if (resumeData.projects.filter(proj => proj.name).length === 0) return null;
        return (
          <div key="projects" className={spacingClass}>
            <h4 className={headerClass}>PROJECTS</h4>
            {resumeData.projects.filter(proj => proj.name).map((proj, index) => (
              <div key={index} className="mb-3">
                <h5 className="font-bold text-[12px]" style={{ lineHeight: '1.4' }}>{proj.name}</h5>
                <p className="text-[11px] font-medium mb-1" style={{ lineHeight: '1.4' }}>{proj.technologies}</p>
                <p className="text-[11px]" style={{ lineHeight: '1.4' }}>{proj.description}</p>
              </div>
            ))}
          </div>
        );
        
      case 'education':
        if (resumeData.education.filter(edu => edu.school || edu.degree).length === 0) return null;
        return (
          <div key="education" className={spacingClass}>
            <h4 className={headerClass}>EDUCATION</h4>
            {resumeData.education.filter(edu => edu.school || edu.degree).map((edu, index) => (
              <div key={index} className="mb-4">
                <div className="flex justify-between" style={{ lineHeight: '1.4' }}>
                  <h5 className="font-bold text-[12px]">{edu.degree || 'Degree'} in {edu.field || 'Field of Study'}</h5>
                  <span className="text-[11px]">{edu.graduationDate || 'Year'}</span>
                </div>
                <p className="text-[12px]" style={{ lineHeight: '1.4' }}>{edu.school || 'School'}</p>
                
                {/* Coursework for academic templates */}
                {(variant === 'academic' || sectionOrder === 'education-first') && (
                  <div className="mt-2">
                    <p className="font-medium text-[11px]" style={{ lineHeight: '1.4' }}>Relevant Coursework:</p>
                    <p className="text-[11px]" style={{ lineHeight: '1.4' }}>{edu.coursework || 'Coursework will appear here'}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        );
        
      case 'achievements':
        if (resumeData.achievements.length === 0) return null;
        return (
          <div key="achievements" className={spacingClass}>
            <h4 className={headerClass}>ACHIEVEMENTS</h4>
            <ul className="list-disc list-inside text-[11px]">
              {resumeData.achievements.map((achievement, index) => (
                <li key={index} className="mb-1" style={{ lineHeight: '1.4' }}>{achievement}</li>
              ))}
            </ul>
          </div>
        );
        
      case 'leadership':
        if (resumeData.leadership.length === 0) return null;
        return (
          <div key="leadership" className={spacingClass}>
            <h4 className={headerClass}>LEADERSHIP</h4>
            <ul className="list-disc list-inside text-[11px]">
              {resumeData.leadership.map((leadership, index) => (
                <li key={index} className="mb-1" style={{ lineHeight: '1.4' }}>{leadership}</li>
              ))}
            </ul>
          </div>
        );
        
      case 'interests':
        return renderInterests();
        
      case 'languages':
        if (resumeData.personal.languages.length === 0) return null;
        return (
          <div key="languages" className={spacingClass}>
            <h4 className={headerClass}>LANGUAGES</h4>
            <div className="flex flex-wrap gap-2">
              {resumeData.personal.languages.map((language, index) => (
                <span 
                  key={index} 
                  className="px-2 py-1 border border-black text-[11px]"
                  style={{ lineHeight: '1.4' }}
                >
                  {language}
                </span>
              ))}
            </div>
          </div>
        );
        
      default:
        return null;
    }
  };
  
  // Render sections in specified order
  const renderSections = () => {
    const order = getSectionOrder();
    return order.map(sectionType => renderSection(sectionType)).filter(Boolean);
  };

  return (
    <ResumeCanvas>
      <div id="resume-preview-content" className={`w-full min-h-full bg-white text-black ${getFontFamily()}`}>
        
        {/* Header with Photo Placement */}
        <div className={`flex ${photoPlacement === 'right-block' ? 'justify-between' : 'flex-col'} ${getHeaderVariantStyles().container}`}>
          {/* Left/main content */}
          <div className={`flex ${photoPlacement === 'above-name' ? 'flex-col' : 'flex-row items-start'} ${photoPlacement === 'inline-header' ? 'gap-4' : ''} ${headerAlignment === 'center' ? 'items-center text-center' : 'items-start'}`}>
            {/* Photo - Inline with header */}
            {showPhoto && photoPlacement === 'inline-header' && (
              <div className="flex-shrink-0">
                <div className="w-16 h-24 border border-gray-300 bg-gray-50 flex items-center justify-center">
                  <span className="text-gray-500 text-xs text-center px-1">[Photo]</span>
                </div>
              </div>
            )}
            
            {/* Photo - Above name */}
            {showPhoto && photoPlacement === 'above-name' && (
              <div className="flex justify-center mb-4 w-full">
                <div className="w-24 h-32 border border-gray-300 bg-gray-50 flex items-center justify-center">
                  <span className="text-gray-500 text-xs text-center px-1">[Photo]</span>
                </div>
              </div>
            )}
            
            {/* Name and Contact Details */}
            <div className={`${headerAlignment === 'center' ? 'text-center' : 'text-left'} w-full`}>
              <h3 className={`${getHeaderVariantStyles().name} preview-name`} style={{ lineHeight: '1.4' }}>{resumeData.personal.fullName || 'Your Name'}</h3>
              <p className={`${getHeaderVariantStyles().title} preview-title`} style={{ lineHeight: '1.4' }}>{resumeData.personal.title || 'Your Title'}</p>
              <p className={`${getHeaderVariantStyles().contact} preview-contact`} style={{ lineHeight: '1.4' }}>
                {resumeData.personal.email || 'Email'} | 
                {resumeData.personal.phone || 'Phone'} | 
                {resumeData.personal.github && `${resumeData.personal.github} | `}
                {resumeData.personal.portfolio && `${resumeData.personal.portfolio} | `}
                {resumeData.personal.linkedIn || 'LinkedIn'}
              </p>
            </div>
          </div>
          
          {/* Photo - Right block */}
          {showPhoto && photoPlacement === 'right-block' && (
            <div className="flex-shrink-0">
              <div className="w-20 h-28 border border-gray-300 bg-gray-50 flex items-center justify-center">
                <span className="text-gray-500 text-xs text-center px-1">[Photo]</span>
              </div>
            </div>
          )}
        </div>
        
        {/* Render sections in appropriate order */}
        {renderSections()}
      </div>
    </ResumeCanvas>
  );
};

export default BaseTemplate;