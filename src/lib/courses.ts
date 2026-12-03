export interface Course {
  id: string;
  title: string;
  description: string;
  week: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedHours: number;
  tasks: string[];
  co: string[];
  prerequisites?: string[];
}

export interface Task {
  id: string;
  courseId: string;
  title: string;
  description: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  estimatedMinutes: number;
  instructions: string[];
  references: Reference[];
  skills: string[];
  initialState: InitialState;
  check: any;
  hints: string[];
  aiContext: AIContext;
  examQuestion?: ExamQuestion;
}

export interface Reference {
  title: string;
  url: string;
}

export interface InitialState {
  files?: Record<string, string>;
  commands?: string[];
  snapshots?: string[];
}

export interface AIContext {
  allowedCommands: string[];
  blockedCommands?: string[];
}

export interface ExamQuestion {
  marks: 2 | 5 | 10;
  question: string;
  modelAnswer: string;
  diagram?: string;
}

export const COURSES: Course[] = [
  {
    id: 'platform-intro',
    title: 'Platform Introduction',
    description: 'Get familiar with the LinuxAdmin platform and basic terminal usage',
    week: 1,
    difficulty: 'beginner',
    estimatedHours: 1,
    tasks: ['task_001', 'task_002', 'task_003'],
    co: ['CO1', 'CO5']
  },
  {
    id: 'linux-start',
    title: 'First Steps in Linux',
    description: 'Navigate the filesystem, manage files, and read logs',
    week: 1,
    difficulty: 'beginner',
    estimatedHours: 2,
    tasks: ['task_004', 'task_005', 'task_006', 'task_007', 'task_008', 'task_009', 'task_010', 'task_011'],
    co: ['CO1', 'CO5']
  },
  {
    id: 'linux-fundamentals',
    title: 'Linux Fundamentals',
    description: 'Kernel, shell, and basic scripting',
    week: 2,
    difficulty: 'beginner',
    estimatedHours: 3,
    tasks: ['task_012', 'task_013', 'task_014', 'task_015', 'task_016', 'task_017'],
    co: ['CO1', 'CO2']
  },
  {
    id: 'filesystem-permissions',
    title: 'Filesystem & Permissions',
    description: 'Directory structure, permissions, ACLs, and mounting',
    week: 3,
    difficulty: 'beginner',
    estimatedHours: 3,
    tasks: ['task_018', 'task_019', 'task_020', 'task_021', 'task_022'],
    co: ['CO1', 'CO3']
  },
  {
    id: 'user-administration',
    title: 'User Administration',
    description: 'User/group management, sudo, PAM, and auditd',
    week: 4,
    difficulty: 'intermediate',
    estimatedHours: 3,
    tasks: ['task_023', 'task_024', 'task_025', 'task_026', 'task_027'],
    co: ['CO1', 'CO3']
  },
  {
    id: 'process-control',
    title: 'Process Control',
    description: 'Process management, signals, priority, and troubleshooting',
    week: 5,
    difficulty: 'intermediate',
    estimatedHours: 3,
    tasks: ['task_028', 'task_029', 'task_030', 'task_031', 'task_032'],
    co: ['CO2', 'CO5']
  },
  {
    id: 'automation-ipc',
    title: 'Automation & IPC',
    description: 'Cron, at, and inter-process communication',
    week: 6,
    difficulty: 'intermediate',
    estimatedHours: 2,
    tasks: ['task_033', 'task_034', 'task_035', 'task_036'],
    co: ['CO2']
  },
  {
    id: 'performance-tuning',
    title: 'Performance Tuning',
    description: 'Resource monitoring, memory, swap, and optimization',
    week: 7,
    difficulty: 'intermediate',
    estimatedHours: 2,
    tasks: ['task_037', 'task_038', 'task_039', 'task_040'],
    co: ['CO2', 'CO5']
  },
  {
    id: 'storage-management',
    title: 'Storage Management',
    description: 'LVM, RAID, partitioning, and disk optimization',
    week: 8,
    difficulty: 'advanced',
    estimatedHours: 3,
    tasks: ['task_041', 'task_042', 'task_043', 'task_044', 'task_045'],
    co: ['CO1', 'CO4']
  },
  {
    id: 'package-management',
    title: 'Package Management',
    description: 'apt, dpkg, repositories, and dependency management',
    week: 9,
    difficulty: 'beginner',
    estimatedHours: 2,
    tasks: ['task_046', 'task_047', 'task_048', 'task_049'],
    co: ['CO1']
  },
  {
    id: 'network-security',
    title: 'Network & Security',
    description: 'Network configuration, firewalls, SSH, and VPN',
    week: 10,
    difficulty: 'advanced',
    estimatedHours: 3,
    tasks: ['task_050', 'task_051', 'task_052', 'task_053', 'task_054'],
    co: ['CO3', 'CO4']
  },
  {
    id: 'server-deployment',
    title: 'Server Deployment',
    description: 'Web servers, databases, SSL, and load balancing',
    week: 11,
    difficulty: 'advanced',
    estimatedHours: 3,
    tasks: ['task_055', 'task_056', 'task_057', 'task_058', 'task_059'],
    co: ['CO4']
  },
  {
    id: 'operations-backup',
    title: 'Operations & Backup',
    description: 'SSH keys, rsync, quotas, and disaster recovery',
    week: 12,
    difficulty: 'advanced',
    estimatedHours: 2,
    tasks: ['task_060', 'task_061', 'task_062', 'task_063'],
    co: ['CO2', 'CO4']
  },
  {
    id: 'production-hardening',
    title: 'Production Hardening',
    description: 'Monitoring, Fail2Ban, SELinux/AppArmor, and security auditing',
    week: 13,
    difficulty: 'advanced',
    estimatedHours: 3,
    tasks: ['task_064', 'task_065', 'task_066', 'task_067'],
    co: ['CO3', 'CO5']
  }
];

export function getCourse(id: string): Course | undefined {
  return COURSES.find(c => c.id === id);
}

export function getTasksForCourse(courseId: string): string[] {
  const course = getCourse(courseId);
  return course?.tasks || [];
}

export function getAllTaskIds(): string[] {
  return COURSES.flatMap(c => c.tasks);
}

export function getCourseByWeek(week: number): Course | undefined {
  return COURSES.find(c => c.week === week);
}
