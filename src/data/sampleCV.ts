import { CVFormData } from '../types';

export const sampleCVData: CVFormData = {
  personalInfo: {
    fullName: 'Elena Rostova',
    professionalTitle: 'Lead Software Architect & Engineering Manager',
    email: 'elena.rostova@example.com',
    phone: '+1 (555) 234-5678',
    location: 'San Francisco, CA',
    website: 'https://elenarostova.dev',
    linkedin: 'linkedin.com/in/elenarostova',
    summary:
      'Distinguished Software Architect with 10+ years of expertise designing resilient cloud infrastructure and leading distributed engineering teams. Specialized in high-throughput distributed systems, event-driven architectures, and developer productivity tooling.',
    profileImageUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop&crop=faces&auto=format&q=80',
    profileImageShape: 'circle',
    profileImageSize: 'medium',
    additionalFields: [
      {
        id: 'opt-1',
        label: 'Nationality',
        value: 'American / EU Citizen',
        iconType: 'flag',
      },
      {
        id: 'opt-2',
        label: 'GitHub',
        value: 'github.com/elena-arch',
        iconType: 'github',
      },
    ],
  },
  experiences: [
    {
      id: 'exp-1',
      role: 'Principal Systems Architect',
      company: 'Aura Cloud Technologies',
      location: 'San Francisco, CA',
      startDate: 'Jan 2022',
      endDate: 'Present',
      current: true,
      bullets: [
        'Architected real-time stream processing platform processing 12B+ daily telemetry events with sub-50ms latency.',
        'Spearheaded migration of legacy monolith to microservices across 3 cloud regions, cutting compute costs by 34%.',
        'Mentored 18 senior and staff engineers, standardizing design review patterns and distributed tracing across 42 services.',
      ],
    },
    {
      id: 'exp-2',
      role: 'Staff Software Engineer',
      company: 'Starlight Analytics',
      location: 'Palo Alto, CA',
      startDate: 'Mar 2018',
      endDate: 'Dec 2021',
      current: false,
      bullets: [
        'Designed high-availability transactional data pipelines servicing 450 enterprise enterprise clients.',
        'Engineered an automated schema validation framework that reduced production incident response time by 60%.',
        'Authored and published company open-source RPC client library adopted by 2,000+ developer accounts.',
      ],
    },
    {
      id: 'exp-3',
      role: 'Senior Backend Engineer',
      company: 'Nexus Interactive',
      location: 'Seattle, WA',
      startDate: 'Jun 2015',
      endDate: 'Feb 2018',
      current: false,
      bullets: [
        'Implemented distributed cache synchronization using Redis cluster, improving API p99 latency from 320ms to 42ms.',
        'Constructed continuous delivery workflows using GitHub Actions and Kubernetes container orchestration.',
      ],
    },
  ],
  education: [
    {
      id: 'edu-1',
      degree: 'Master of Science in Computer Science',
      school: 'Stanford University',
      location: 'Stanford, CA',
      startDate: '2013',
      endDate: '2015',
      highlights: [
        'Specialization in Distributed Systems & Networking',
        'Dean’s Graduate Research Fellow; Published thesis on Byzantine fault tolerance',
      ],
    },
    {
      id: 'edu-2',
      degree: 'Bachelor of Science in Computer Engineering',
      school: 'University of Washington',
      location: 'Seattle, WA',
      startDate: '2009',
      endDate: '2013',
      highlights: [
        'Summa Cum Laude (GPA: 3.94 / 4.00)',
        'President of Association for Computing Machinery (ACM) Student Chapter',
      ],
    },
  ],
  skills: [
    {
      id: 'skill-1',
      name: 'Languages & Core',
      skills: ['TypeScript', 'Go', 'Python', 'Rust', 'Node.js', 'SQL', 'GraphQL'],
    },
    {
      id: 'skill-2',
      name: 'Cloud & Infrastructure',
      skills: ['Google Cloud Platform (GCP)', 'Kubernetes (K8s)', 'Terraform', 'Docker', 'Kafka', 'Redis', 'PostgreSQL'],
    },
    {
      id: 'skill-3',
      name: 'Architecture & Leadership',
      skills: ['Distributed Systems', 'Microservices', 'Event-Driven Design', 'CI/CD Pipelines', 'Engineering Management', 'Team Mentorship'],
    },
  ],
};
