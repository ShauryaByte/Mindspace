import { ExperienceContract, ExperienceDomain, ExperienceStatus } from '@/types/framework';

/**
 * Single Source of Truth for Platform Experiences Metadata
 * All 12 future experiences are defined here as PLANNED/unbuilt.
 */
export const EXPERIENCE_REGISTRY: ExperienceContract[] = [
  // --- INVESTIGATE DOMAIN ---
  {
    id: 'exp_internet_detective',
    slug: 'internet-detective',
    title: 'Internet Detective',
    shortDescription: 'Deductive web research and digital OSINT investigation challenges.',
    description: 'Solve complex open-source intelligence puzzles, trace digital breadcrumbs, and piece together evidence using web detective techniques.',
    domain: 'INVESTIGATE',
    status: 'available',
    difficulty: 'intermediate',
    estimatedDuration: '15-20 mins',
    route: '/investigate/internet-detective',
    version: '0.1.0',
    iconName: 'Search',
    tags: ['OSINT', 'Investigation', 'Deduction', 'Web Research'],
    requiresAi: true,
    supportsScoring: true,
    hasQualitativeResults: true,
  },
  {
    id: 'exp_cyber_escape',
    slug: 'cyber-escape',
    title: 'Cyber Escape / SOC Logs',
    shortDescription: 'Forensic log analysis and security incident response simulation.',
    description: 'Analyze real-time SOC logs, spot suspicious network anomalies, investigate threat vectors, and resolve cybersecurity incidents under pressure.',
    domain: 'INVESTIGATE',
    status: 'available',
    difficulty: 'advanced',
    estimatedDuration: '20-25 mins',
    route: '/investigate/cyber-escape',
    version: '0.1.0',
    iconName: 'ShieldAlert',
    tags: ['Cybersecurity', 'SOC Logs', 'Forensics', 'Incident Response'],
    requiresAi: false,
    supportsScoring: true,
    hasQualitativeResults: true,
  },

  // --- EXPLORE DOMAIN ---
  {
    id: 'exp_rabbit_hole',
    slug: 'rabbit-hole',
    title: 'Rabbit Hole',
    shortDescription: 'Deep-dive knowledge discovery paths across interconnected concepts.',
    description: 'Navigate branching node graphs of fascinating topics, uncover unexpected connections, and explore rabbit holes of human knowledge.',
    domain: 'EXPLORE',
    status: 'available',
    difficulty: 'adaptive',
    estimatedDuration: '10-30 mins',
    route: '/explore/rabbit-hole',
    version: '0.1.0',
    iconName: 'Compass',
    tags: ['Curiosity', 'Knowledge Graph', 'Exploration', 'Deep Dive'],
    requiresAi: true,
    supportsScoring: false,
    hasQualitativeResults: true,
  },
  {
    id: 'exp_website_time_machine',
    slug: 'website-time-machine',
    title: 'Website Time Machine',
    shortDescription: 'Explore the evolution of web interfaces and digital culture.',
    description: 'Travel back in time to inspect early web snapshots, trace UI paradigm shifts, and analyze how digital products evolved over decades.',
    domain: 'EXPLORE',
    status: 'available',
    difficulty: 'beginner',
    estimatedDuration: '10-15 mins',
    route: '/explore/website-time-machine',
    version: '0.1.0',
    iconName: 'History',
    tags: ['Web Archives', 'Design History', 'UI Evolution'],
    requiresAi: false,
    supportsScoring: false,
    hasQualitativeResults: true,
  },
  {
    id: 'exp_you_are_here',
    slug: 'you-are-here',
    title: 'The You Are Here',
    shortDescription: 'Spatial self-orientation across cosmic and historical scales.',
    description: 'Interactive scale perspective tool placing your present moment into perspective against geological time, technological eras, and cosmic distances.',
    domain: 'EXPLORE',
    status: 'available',
    difficulty: 'beginner',
    estimatedDuration: '5-10 mins',
    route: '/explore/you-are-here',
    version: '0.1.0',
    iconName: 'MapPin',
    tags: ['Perspective', 'Cosmic Scale', 'Self Discovery'],
    requiresAi: false,
    supportsScoring: false,
    hasQualitativeResults: true,
  },

  // --- THINK DOMAIN ---
  {
    id: 'exp_digital_twin',
    slug: 'digital-twin',
    title: 'Digital Twin',
    shortDescription: 'Construct and interact with a reflective cognitive model of yourself.',
    description: 'Model your core decision-making frameworks, cognitive biases, and personal values to simulate responses to complex dilemmas.',
    domain: 'THINK',
    status: 'planned',
    difficulty: 'advanced',
    estimatedDuration: '15-25 mins',
    route: '/think/digital-twin',
    version: '0.1.0',
    iconName: 'Cpu',
    tags: ['Cognitive Model', 'Self Reflection', 'Simulation'],
    requiresAi: true,
    supportsScoring: false,
    hasQualitativeResults: true,
  },
  {
    id: 'exp_thought_judgment',
    slug: 'thought-judgment',
    title: 'Thought Judgment',
    shortDescription: 'Evaluate argument validity, fallacies, and logical consistency.',
    description: 'Critique complex arguments, isolate hidden assumptions, detect logical fallacies, and refine your analytical reasoning precision.',
    domain: 'THINK',
    status: 'available',
    difficulty: 'intermediate',
    estimatedDuration: '10-15 mins',
    route: '/think/thought-judgment',
    version: '0.1.0',
    iconName: 'Brain',
    tags: ['Logic', 'Critical Thinking', 'Fallacies', 'Reasoning'],
    requiresAi: true,
    supportsScoring: true,
    hasQualitativeResults: true,
  },
  {
    id: 'exp_thought_matching',
    slug: 'thought-matching',
    title: 'Thought Matching',
    shortDescription: 'Match abstract conceptual structures across disparate domains.',
    description: 'Identify deep structural analogies between physics, biology, economics, and human behavior to build cross-disciplinary mental models.',
    domain: 'THINK',
    status: 'available',
    difficulty: 'intermediate',
    estimatedDuration: '10-15 mins',
    route: '/think/thought-matching',
    version: '0.1.0',
    iconName: 'GitFork',
    tags: ['Analogies', 'Pattern Matching', 'Mental Models'],
    requiresAi: true,
    supportsScoring: true,
    hasQualitativeResults: true,
  },
  {
    id: 'exp_what_if',
    slug: 'what-if',
    title: 'What If?',
    shortDescription: 'Simulate counterfactual scenarios and second-order consequences.',
    description: 'Explore counterfactual history, policy interventions, and scientific divergences to map out branching ripple effects and systemic impacts.',
    domain: 'THINK',
    status: 'available',
    difficulty: 'intermediate',
    estimatedDuration: '15-20 mins',
    route: '/think/what-if',
    version: '0.1.0',
    iconName: 'HelpCircle',
    tags: ['Counterfactual', 'Simulation', 'Second Order Effects'],
    requiresAi: true,
    supportsScoring: false,
    hasQualitativeResults: true,
  },
  {
    id: 'exp_natural_writing',
    slug: 'natural-writing',
    title: 'Natural Writing',
    shortDescription: 'Refine phrasing, correct grammar, and naturalize expression.',
    description: 'Transform awkward, ungrammatical, or formulaic text into clear, fluent, authentic human expression while preserving core meaning.',
    domain: 'THINK',
    status: 'available',
    difficulty: 'beginner',
    estimatedDuration: '5-10 mins',
    route: '/think/natural-writing',
    version: '0.1.0',
    iconName: 'PenTool',
    tags: ['Writing', 'Naturalize', 'Grammar', 'Clarity'],
    requiresAi: true,
    supportsScoring: false,
    hasQualitativeResults: true,
  },

  // --- TEST DOMAIN ---
  {
    id: 'exp_human_benchmark',
    slug: 'human-benchmark',
    title: 'Human Benchmark',
    shortDescription: 'Measure cognitive reaction time, memory span, and visual precision.',
    description: 'A suite of precise cognitive performance tests measuring reaction speed, verbal memory, visual spatial memory, and focus endurance.',
    domain: 'TEST',
    status: 'available',
    difficulty: 'adaptive',
    estimatedDuration: '5-10 mins',
    route: '/test/human-benchmark',
    version: '0.1.0',
    iconName: 'Zap',
    tags: ['Benchmark', 'Reaction Time', 'Cognition', 'Precision'],
    requiresAi: false,
    supportsScoring: true,
    hasQualitativeResults: false,
  },

  // --- BUILD DOMAIN ---
  {
    id: 'exp_one_goal',
    slug: 'one-goal',
    title: 'One Goal',
    shortDescription: 'Focused long-term singular execution trajectory.',
    description: 'Deconstruct a single high-leverage objective into daily focused actions, eliminate distractions, and track compounding momentum.',
    domain: 'BUILD',
    status: 'available',
    difficulty: 'intermediate',
    estimatedDuration: '10-15 mins',
    route: '/build/one-goal',
    version: '0.1.0',
    iconName: 'Hammer',
    tags: ['Execution', 'Focus', 'Goal Progress', 'Momentum'],
    requiresAi: false,
    supportsScoring: true,
    hasQualitativeResults: true,
  },

  // --- LEARN DOMAIN ---
  {
    id: 'exp_explain_like_five',
    slug: 'explain-it-like-im-five',
    title: "Explain It Like I'm Five",
    shortDescription: 'Deconstruct complex topics into multi-level simple mental models.',
    description: 'Break down quantum mechanics, macroeconomics, or cryptography into intuitive analogies, multi-tier explanations, and core principles.',
    domain: 'LEARN',
    status: 'available',
    difficulty: 'beginner',
    estimatedDuration: '10-15 mins',
    route: '/learn/explain-it-like-im-five',
    version: '0.1.0',
    iconName: 'GraduationCap',
    tags: ['First Principles', 'Feynman Technique', 'Learning'],
    requiresAi: true,
    supportsScoring: false,
    hasQualitativeResults: true,
  },
];

export interface DomainInfo {
  domain: ExperienceDomain;
  name: string;
  tagline: string;
  description: string;
  iconName: string;
}

export const DOMAIN_METADATA: Record<ExperienceDomain, DomainInfo> = {
  THINK: {
    domain: 'THINK',
    name: 'Think',
    tagline: 'Cognitive Models & Analytical Reasoning',
    description: 'Question ideas, evaluate logical fallacies, simulate counterfactual scenarios, and naturalize expression.',
    iconName: 'Brain',
  },
  INVESTIGATE: {
    domain: 'INVESTIGATE',
    name: 'Investigate',
    tagline: 'Digital OSINT & Forensic Log Analysis',
    description: 'Follow evidence trails, inspect raw SOC telemetry signals, spot anomalies, and solve investigation challenges.',
    iconName: 'Search',
  },
  EXPLORE: {
    domain: 'EXPLORE',
    name: 'Explore',
    tagline: 'Knowledge Graphs & Perspective Trajectories',
    description: 'Navigate branching node graphs, inspect web interface evolution, and orient yourself across cosmic/historical scales.',
    iconName: 'Compass',
  },
  LEARN: {
    domain: 'LEARN',
    name: 'Learn',
    tagline: 'Mental Models & First Principles',
    description: 'Deconstruct complex technical topics into intuitive analogies, multi-tier breakdowns, and core mental models.',
    iconName: 'GraduationCap',
  },
  BUILD: {
    domain: 'BUILD',
    name: 'Build',
    tagline: 'Goal Execution Trajectories',
    description: 'Deconstruct singular high-leverage objectives into daily focused actions, eliminate friction, and build momentum.',
    iconName: 'Hammer',
  },
  TEST: {
    domain: 'TEST',
    name: 'Test',
    tagline: 'Cognitive Benchmarks & Precision Metrics',
    description: 'Measure reaction speed, visual spatial precision, verbal memory span, and focus endurance under pressure.',
    iconName: 'Zap',
  },
};

/**
 * Registry Lookup Helper Functions
 */
export function getAllExperiences(): ExperienceContract[] {
  return EXPERIENCE_REGISTRY;
}

export function getExperienceById(id: string): ExperienceContract | undefined {
  return EXPERIENCE_REGISTRY.find((exp) => exp.id === id);
}

export function getExperienceBySlug(slug: string): ExperienceContract | undefined {
  return EXPERIENCE_REGISTRY.find((exp) => exp.slug === slug);
}

export function getExperiencesByDomain(domain: ExperienceDomain): ExperienceContract[] {
  return EXPERIENCE_REGISTRY.filter((exp) => exp.domain === domain);
}

export function getExperiencesByStatus(status: ExperienceStatus): ExperienceContract[] {
  return EXPERIENCE_REGISTRY.filter((exp) => exp.status === status);
}

export function getDomainMetadata(domain: ExperienceDomain): DomainInfo {
  return DOMAIN_METADATA[domain];
}

export function getAllDomainMetadata(): DomainInfo[] {
  return Object.values(DOMAIN_METADATA);
}
