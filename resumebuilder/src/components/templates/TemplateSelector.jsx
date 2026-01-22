import { useResume } from '../../context/ResumeContext';
import TEMPLATES from './TemplateRegistry';

// Mock resume data for template previews
const mockResumeData = {
  personal: {
    fullName: 'John Doe',
    title: 'Software Engineer',
    email: 'john.doe@email.com',
    phone: '+1 (555) 123-4567',
    github: 'github.com/johndoe',
    portfolio: 'johndoe.dev',
    linkedIn: 'linkedin.com/in/johndoe',
    experienceLevel: '3-5',
    isStudent: false,
    educationLevel: 'bachelor',
    languages: ['English', 'Spanish']
  },
  summary: 'Experienced software engineer with expertise in React, Node.js, and cloud technologies. Passionate about building scalable applications and solving complex problems.',
  experience: [
    {
      jobTitle: 'Senior Software Engineer',
      company: 'Tech Solutions Inc.',
      startDate: 'Jan 2022',
      endDate: 'Present',
      description: 'Developed and maintained web applications using React and Node.js. Led a team of 4 developers on a major product redesign.'
    },
    {
      jobTitle: 'Software Engineer',
      company: 'Innovation Labs',
      startDate: 'Mar 2020',
      endDate: 'Dec 2021',
      description: 'Built RESTful APIs and implemented CI/CD pipelines. Improved application performance by 30%.'
    }
  ],
  education: [
    {
      degree: 'Bachelor of Science',
      field: 'Computer Science',
      school: 'University of Technology',
      graduationDate: '2019',
      coursework: 'Data Structures, Algorithms, Software Engineering'
    }
  ],
  projects: [
    {
      name: 'E-commerce Platform',
      technologies: 'React, Node.js, MongoDB',
      description: 'Full-stack e-commerce solution with payment integration and user authentication.'
    },
    {
      name: 'Task Management App',
      technologies: 'Vue.js, Firebase',
      description: 'Real-time task management application with drag-and-drop functionality.'
    }
  ],
  skills: ['JavaScript', 'React', 'Node.js', 'Python', 'AWS', 'Docker', 'Git'],
  achievements: ['Employee of the Quarter', 'Hackathon Winner 2022'],
  leadership: ['Led team of 4 developers', 'Mentored 2 junior developers'],
  interests: ['Open Source', 'Machine Learning', 'Hiking'],
  templateVariants: {},
  templateSelection: { variant: { experience: 'default', photo: false, density: 'standard' } }
};


const TemplateSelector = ({ currentTemplateId, templateVariants, mockData } = {}) => {
  const { resumeData: contextResumeData, currentTemplate } = useResume();
  
  // Use mock data if requested, otherwise use context data
  const resumeData = mockData ? mockResumeData : contextResumeData;
  
  // Use passed props if available, otherwise use context
  const effectiveTemplateId = currentTemplateId || currentTemplate;
  const effectiveTemplateVariants = templateVariants || resumeData.templateVariants[effectiveTemplateId] || {};
  
  // Get template configuration from registry
  const getTemplateConfig = () => {
    const { experienceLevel, isStudent, educationLevel } = resumeData.personal;
    
    // Use effectiveTemplateId to determine which template to use
    // Extract base template ID from variant ID if needed
    const baseTemplateId = effectiveTemplateId.split('-')[0];
    
    // Check if base template exists, otherwise use classic fallback
    const templateExists = baseTemplateId in TEMPLATES;
    const templateId = templateExists ? baseTemplateId : 'classic';
    
    // Get the base configuration from the registry
    const baseConfig = TEMPLATES[templateId]?.defaultConfig || TEMPLATES.classic.defaultConfig;
    
    // Apply user-specific adjustments based on profile
    let config = {
      ...baseConfig,
      experienceLevel: experienceLevel
    };
    
    // Override with profile-based adjustments
    if (isStudent || experienceLevel === 'no-experience' || educationLevel === 'bachelor' || educationLevel === 'master' || educationLevel === 'doctorate') {
      config = {
        ...config,
        educationFirst: true
      };
    } 
    // Skills-focused: for tech roles, skills after summary
    else if (experienceLevel === 'less-than-3' || experienceLevel === '3-5') {
      config = {
        ...config,
        skillsFirst: true
      };
    } 
    // Modern: for mid to senior level professionals
    else if (experienceLevel === '5-10' || experienceLevel === '10-plus') {
      config = {
        ...config,
        spacing: 'spacious'
      };
    }
    
    return config;
  };
  
  const config = getTemplateConfig();
    
  // Get the template variants from context
  const currentTemplateVariants = effectiveTemplateVariants || {};
    
  // Get the template selection state
  const { variant: templateSelectionVariant } = resumeData.templateSelection || { variant: { experience: 'default', photo: false, density: 'standard' } };
  
  // Combine base config with template-specific variants and template selection variants
  const finalConfig = {
    ...config,
    ...currentTemplateVariants,
    // Override with template selection variant if needed
    showPhoto: currentTemplateVariants.showPhoto !== undefined ? currentTemplateVariants.showPhoto : templateSelectionVariant.photo,
    experienceLevel: currentTemplateVariants.experienceLevel || templateSelectionVariant.experience,
    headerAlignment: currentTemplateVariants.headerAlignment || 'left',
    skillsFirst: currentTemplateVariants.skillsFirst !== undefined ? currentTemplateVariants.skillsFirst : false,
    experiencePriority: currentTemplateVariants.experiencePriority !== undefined ? currentTemplateVariants.experiencePriority : false,
    enhancedSkillsDisplay: currentTemplateVariants.enhancedSkillsDisplay !== undefined ? currentTemplateVariants.enhancedSkillsDisplay : false
  };
    
  // Get the template component from the registry
  const baseTemplateId = effectiveTemplateId.split('-')[0];
  const templateId = baseTemplateId in TEMPLATES ? baseTemplateId : 'classic';
  const TemplateComponent = TEMPLATES[templateId]?.component || TEMPLATES.classic.component;
  
  return <TemplateComponent {...finalConfig} />;
};

export default TemplateSelector;