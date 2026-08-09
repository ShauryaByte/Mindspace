import { HumanBenchmarkModuleInfo } from './types';

export const TOTAL_VALID_TRIALS = 5;
export const MIN_DELAY_MS = 2000;
export const MAX_DELAY_MS = 5000;

export const FUTURE_BENCHMARK_MODULES: HumanBenchmarkModuleInfo[] = [
  {
    id: 'mod_reaction',
    name: 'Reaction Time',
    description: 'Test your visual reflexes and reaction speed in milliseconds.',
    isAvailable: true,
    iconName: 'Zap',
  },
  {
    id: 'mod_memory',
    name: 'Memory Span',
    description: 'Test your short-term verbal and spatial memory capacity.',
    isAvailable: false,
    iconName: 'Brain',
  },
  {
    id: 'mod_pattern',
    name: 'Pattern Recognition',
    description: 'Measure your speed and accuracy in detecting visual patterns.',
    isAvailable: false,
    iconName: 'Grid',
  },
  {
    id: 'mod_visual',
    name: 'Visual Attention',
    description: 'Assess peripheral tracking and visual target discrimination.',
    isAvailable: false,
    iconName: 'Eye',
  },
  {
    id: 'mod_spatial',
    name: 'Spatial Reasoning',
    description: 'Evaluate mental 3D rotation and geometric relationships.',
    isAvailable: false,
    iconName: 'Box',
  },
  {
    id: 'mod_logic',
    name: 'Logic & Reasoning',
    description: 'Test rapid syllogism verification and logical deduction speed.',
    isAvailable: false,
    iconName: 'GitBranch',
  },
  {
    id: 'mod_sequence',
    name: 'Sequence Memory',
    description: 'Remember and repeat increasingly complex tile sequences.',
    isAvailable: false,
    iconName: 'Layers',
  },
];
