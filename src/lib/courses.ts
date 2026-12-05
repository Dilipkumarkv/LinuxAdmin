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

export type LabType = 'terminal' | 'design';

export interface Task {
  id: string;
  courseId: string;
  title: string;
  description: string;
  labType?: LabType;
  labNote?: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  estimatedMinutes: number;
  instructions: string[];
  references: Reference[];
  skills: string[];
  initialState: InitialState;
  check: any;
  hints: string[];
  examQuestion?: ExamQuestion;
}

export interface Reference {
  title: string;
  url: string;
}

export interface InitialState {
  files?: Record<string, string>;
  commands?: string[];
}

export interface ExamQuestion {
  marks: 2 | 5 | 10;
  question: string;
  modelAnswer: string;
  diagram?: string;
}

export const COURSES: Course[] = [
  {
    id: 'os-intro',
    title: 'Introduction to Operating Systems',
    description:
      'Operating-system roles, Linux installation planning, the boot chain, virtualization, and first steps in the command line.',
    week: 1,
    difficulty: 'beginner',
    estimatedHours: 3,
    tasks: ['task_001', 'task_002', 'task_003', 'task_004'],
    co: ['CO1', 'CO5']
  },
  {
    id: 'kernel-shell',
    title: 'Kernel and Shell',
    description:
      'Kernel versus user space, kernel modules, the shell, and shell scripts with variables, conditions, and loops.',
    week: 2,
    difficulty: 'beginner',
    estimatedHours: 3,
    tasks: ['task_005', 'task_006', 'task_007', 'task_008'],
    co: ['CO1', 'CO2', 'CO5']
  },
  {
    id: 'filesystem',
    title: 'Linux File System and Hierarchy',
    description:
      'The filesystem hierarchy, file types, permissions, ownership, ACLs, and mounting filesystems.',
    week: 3,
    difficulty: 'beginner',
    estimatedHours: 3,
    tasks: ['task_009', 'task_010', 'task_011', 'task_012'],
    co: ['CO1', 'CO3']
  },
  {
    id: 'users-groups',
    title: 'User and Group Management',
    description:
      'Accounts, groups, password aging, sudo delegation, SSH access rules, PAM concepts, and auditd.',
    week: 4,
    difficulty: 'intermediate',
    estimatedHours: 3,
    tasks: ['task_013', 'task_014', 'task_015', 'task_016'],
    co: ['CO1', 'CO3']
  },
  {
    id: 'process-management',
    title: 'Process Management',
    description:
      'Process anatomy, states, signals, priorities, and troubleshooting CPU-hungry or stuck processes.',
    week: 5,
    difficulty: 'intermediate',
    estimatedHours: 3,
    tasks: ['task_017', 'task_018', 'task_019', 'task_020'],
    co: ['CO1', 'CO5']
  },
  {
    id: 'scheduling-ipc',
    title: 'Job Scheduling and IPC',
    description:
      'cron and at jobs, diagnosing failed schedules, and inter-process communication with named pipes.',
    week: 6,
    difficulty: 'intermediate',
    estimatedHours: 3,
    tasks: ['task_021', 'task_022', 'task_023', 'task_024'],
    co: ['CO2', 'CO5']
  },
  {
    id: 'resource-management',
    title: 'Resource Management',
    description:
      'CPU and memory monitoring, swap, memory-leak investigation, and performance recommendations.',
    week: 7,
    difficulty: 'intermediate',
    estimatedHours: 3,
    tasks: ['task_025', 'task_026', 'task_027', 'task_028'],
    co: ['CO1', 'CO5']
  },
  {
    id: 'storage',
    title: 'Storage and Disk Management',
    description:
      'Disk usage, partitions, filesystems, LVM, and RAID 1 design and recovery.',
    week: 8,
    difficulty: 'advanced',
    estimatedHours: 3,
    tasks: ['task_029', 'task_030', 'task_031', 'task_032'],
    co: ['CO1', 'CO3', 'CO4', 'CO5']
  },
  {
    id: 'packages',
    title: 'Package Management',
    description:
      'dpkg and apt, repositories, dependency repair, and building a local package repository.',
    week: 9,
    difficulty: 'beginner',
    estimatedHours: 3,
    tasks: ['task_033', 'task_034', 'task_035', 'task_036'],
    co: ['CO1', 'CO3']
  },
  {
    id: 'networking-security',
    title: 'Networking and Security',
    description:
      'Interfaces, addressing, DNS and routes, connectivity troubleshooting, firewalls, SSH, and VPN planning.',
    week: 10,
    difficulty: 'advanced',
    estimatedHours: 3,
    tasks: ['task_037', 'task_038', 'task_039', 'task_040'],
    co: ['CO3', 'CO5']
  },
  {
    id: 'server-admin',
    title: 'Linux Server Administration',
    description:
      'Web servers, virtual hosts, databases, TLS, and load-balancing configuration.',
    week: 11,
    difficulty: 'advanced',
    estimatedHours: 3,
    tasks: ['task_041', 'task_042', 'task_043', 'task_044'],
    co: ['CO3', 'CO4']
  },
  {
    id: 'remote-backup',
    title: 'Remote Server Access and Backup Strategies',
    description:
      'SSH keys, secure file transfer, tar and rsync backups, disaster recovery, and disk quotas.',
    week: 12,
    difficulty: 'advanced',
    estimatedHours: 3,
    tasks: ['task_045', 'task_046', 'task_047', 'task_048'],
    co: ['CO2', 'CO3']
  },
  {
    id: 'monitoring-hardening',
    title: 'Server Monitoring and Performance Optimization',
    description:
      'Log analysis, unauthorized-access detection, Fail2Ban, SELinux/AppArmor, auditing, and performance tuning.',
    week: 13,
    difficulty: 'advanced',
    estimatedHours: 3,
    tasks: ['task_049', 'task_050', 'task_051', 'task_052'],
    co: ['CO3', 'CO5']
  }
];

export function getCourse(id: string): Course | undefined {
  return COURSES.find((course) => course.id === id);
}

export function getTasksForCourse(courseId: string): string[] {
  const course = getCourse(courseId);
  return course?.tasks || [];
}

export function getAllTaskIds(): string[] {
  return COURSES.flatMap((course) => course.tasks);
}

export function getCourseByWeek(week: number): Course | undefined {
  return COURSES.find((course) => course.week === week);
}
