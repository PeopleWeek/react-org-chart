import avatarPersonnel from './assets/avatar-personnel.svg'
import avatarDepartment from './assets/avatar-department.svg'
import avatarFunction from './assets/avatar-function.svg'
import avatarOrg from './assets/avatar-org.svg'

export const departmentTree = {
  id: 'operations',
  department: {
    name: 'Operations',
    code: 'OPS',
    avatar: avatarOrg,
    showPeopleIcon: true,
    childCount: 4,
  },
  hasParent: true,
  children: [
    {
      id: 'facilities',
      department: {
        name: 'Facilities',
        code: 'FAC',
        avatar: avatarFunction,
        showPeopleIcon: true,
        childCount: 3,
      },
      hasChild: true,
    },
    {
      id: 'procurement',
      department: {
        name: 'Procurement',
        code: 'PROC',
        avatar: avatarFunction,
        showPeopleIcon: false,
      },
    },
    {
      id: 'employee-communications',
      department: {
        name: 'Communications',
        code: 'COMMS',
        avatar: avatarFunction,
        showPeopleIcon: true,
      },
    },
    {
      id: 'records-management',
      department: {
        name: 'Records Management',
        code: null,
        avatar: avatarFunction,
      },
    },
  ],
}

export const departmentChildren = [
  {
    id: 'maintenance',
    department: {
      name: 'Maintenance',
      code: 'MAINT',
      avatar: avatarDepartment,
      showPeopleIcon: true,
    },
  },
  {
    id: 'space-planning',
    department: {
      name: 'Space Planning',
      code: 'SP',
      avatar: avatarDepartment,
      childCount: 3,
    },
    hasChild: true,
  },
  {
    id: 'site-support',
    department: {
      name: 'Site Support',
      code: 'SS',
      avatar: avatarDepartment,
    },
  },
]

export const departmentGrandchildren = [
  {
    id: 'employee-engagement-services',
    department: {
      name: 'Internal Communications and Employee Engagement Services',
      code: 'INTERNAL-COMMS EMPLOYEE-ENGAGEMENT SERVICES',
      avatar: avatarDepartment,
      showPeopleIcon: true,
    },
  },
  {
    id: 'workplace-transformation',
    department: {
      name: 'Space Planning and Workplace Experience Management',
      code: 'SPACE-PLANNING WORKPLACE-EXPERIENCE MGMT',
      avatar: avatarDepartment,
    },
  },
  {
    id: 'occupancy-analytics',
    department: {
      name: 'Facilities Information and Workplace Occupancy Analytics',
      code: 'FIWOA',
      avatar: avatarDepartment,
    },
  },
]

export const departmentParent = {
  id: 'head-office',
  department: {
    name: 'Head Office',
    code: 'HO',
    avatar: avatarOrg,
    showPeopleIcon: true,
    childCount: 1,
  },
  hasParent: false,
}

export const tree = {
  id: 100,
  person: {
    id: 100,
    avatar: avatarPersonnel,
    name: 'Henry monger',
    title: 'Manager',
    reports: 5,
  },
  hasChild: true,
  hasParent: true,
  children: [],
}

export const tree1 = [
  {
    id: 36,
    person: {
      id: 36,
      avatar: avatarPersonnel,
      name: 'Tomasz polaski',
      title: 'IT Support Lead',
      department: 'Technology',
      reports: 5,
    },
    hasChild: true,
    hasParent: true,
  },
  {
    id: 32,
    person: {
      id: 32,
      avatar: avatarPersonnel,
      name: 'Emanuel walker',
      title: 'IT Specialist',
      department: null,
    },
    hasChild: false,
    hasParent: true,
  },
  {
    id: 25,
    person: {
      id: 25,
      avatar: avatarPersonnel,
      name: 'Kerry peter',
      title: 'Operations Lead',
      department: 'Service Operations',
      reports: 5,
    },
    hasChild: true,
    hasParent: true,
  },
  {
    id: 31,
    person: {
      id: 31,
      avatar: avatarPersonnel,
      name: 'Jamie Patel',
      title: 'IT Specialist',
      department: 'Technology',
      reports: 0,
    },
    hasChild: false,
    hasParent: true,
  },
  {
    id: 33,
    person: {
      id: 33,
      avatar: avatarPersonnel,
      name: 'Avery Chen',
      department: null,
    },
    hasChild: false,
    hasParent: true,
  },
]

export const tree2 = [
  {
    id: 56,
    person: {
      id: 56,
      avatar: avatarPersonnel,
      name: 'Sam John',
      title: 'Service Desk Lead',
      reports: 6,
      link: 'https://github.com/PeopleWeek/react-org-chart',
    },
    hasChild: true,
    hasParent: true,
  },
  {
    id: 66,
    person: {
      id: 66,
      avatar: avatarPersonnel,
      name: 'John doe',
      title: 'Developer',
      link: 'https://github.com/PeopleWeek/react-org-chart',
    },
    hasChild: false,
    hasParent: true,
  },
  {
    id: 76,
    person: {
      id: 76,
      avatar: avatarPersonnel,
      name: 'Emilia rogers',
      title: 'Developer',
      department: '',
      link: 'https://github.com/PeopleWeek/react-org-chart',
    },
    hasChild: false,
    hasParent: true,
  },
  {
    id: 60,
    person: {
      id: 60,
      avatar: avatarPersonnel,
      name: 'Ellen cott',
      department: '',
    },
    hasChild: false,
    hasParent: true,
  },
  {
    id: 67,
    person: {
      id: 67,
      avatar: avatarPersonnel,
      name: 'Riley Gomez',
      title: 'Identity Analyst',
      department: 'Technology',
      reports: 0,
    },
    hasChild: false,
    hasParent: true,
  },
]

export const tree3 = [
  {
    id: 70,
    person: {
      id: 70,
      avatar: avatarPersonnel,
      name: 'Kenneth dom',
      title: 'IT Officer',
    },
    hasChild: false,
    hasParent: true,
  },
  {
    id: 45,
    person: {
      id: 45,
      avatar: avatarPersonnel,
      name: 'Kin baker',
      title: 'IT Officer',
      department: null,
    },
    hasChild: false,
    hasParent: true,
  },
  {
    id: 46,
    person: {
      id: 46,
      avatar: avatarPersonnel,
      name: 'Christopher Alexander Bennett',
      title: 'Employee Lifecycle Systems and People Analytics Integration Specialist',
      department: 'People Technology and Business Operations',
    },
    hasChild: false,
    hasParent: true,
  },
  {
    id: 47,
    person: {
      id: 47,
      avatar: avatarPersonnel,
      name: 'Alexandria Catherine Montgomery',
      title: 'Senior Information Technology Support Specialist for Enterprise Collaboration Platforms',
      department: 'Enterprise Infrastructure and Workplace Services',
    },
    hasChild: false,
    hasParent: true,
  },
  {
    id: 48,
    person: {
      id: 48,
      avatar: avatarPersonnel,
      name: 'Isabella Fernanda Rodriguez',
      title: 'Principal Specialist for Enterprise Access and Identity Lifecycle Management',
      department: 'Technology Operations and Identity Management Services',
    },
    hasChild: false,
    hasParent: true,
  },
  {
    id: 49,
    person: {
      id: 49,
      avatar: avatarPersonnel,
      name: 'Morgan Leigh Rivera',
      title: 'Regional Service Operations and Customer Escalation Coordination Specialist',
      department: 'Customer Success and Field Operations',
    },
    hasChild: false,
    hasParent: true,
  },
]

export const tree4 = [
  {
    id: 102,
    person: {
      id: 102,
      avatar: avatarPersonnel,
      name: 'Hendy kinger',
      title: 'Manager',
    },
    hasChild: false,
    hasParent: true,
  },
  {
    id: 455,
    person: {
      id: 455,
      avatar: avatarPersonnel,
      name: 'Kate baker',
      title: 'IT Officer',
    },
    hasChild: false,
    hasParent: true,
  },
  {
    id: 444,
    person: {
      id: 444,
      avatar: avatarPersonnel,
      name: 'John medis',
      title: 'IT Officer',
    },
    hasChild: false,
    hasParent: true,
  },
  {
    id: 456,
    person: {
      id: 456,
      avatar: avatarPersonnel,
      name: 'Brett lee',
      title: 'IT Officer',
    },
    hasChild: false,
    hasParent: true,
  },
  {
    id: 457,
    person: {
      id: 457,
      avatar: avatarPersonnel,
      name: 'Morgan Rivera',
      title: 'Service Coordinator',
      department: 'Field Operations',
    },
    hasChild: false,
    hasParent: true,
  },
]
