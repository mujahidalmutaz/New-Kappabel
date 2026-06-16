import { TrainingRequest, RequestStatus, Priority, TrainingType, Department } from '@/types'

const statuses: RequestStatus[] = ['draft', 'submitted', 'manager_approval', 'training_review', 'assigned', 'in_progress', 'completed', 'rejected']
const priorities: Priority[] = ['low', 'medium', 'high', 'critical']
const trainingTypes: TrainingType[] = ['technical', 'soft_skills', 'leadership', 'compliance', 'product', 'safety', 'other']
const departments: Department[] = ['HR', 'Finance', 'Marketing', 'Engineering', 'Operations']

const trainingTitles = [
  'Advanced React Development Workshop',
  'Leadership Excellence Program',
  'Financial Modeling & Analysis',
  'Digital Marketing Masterclass',
  'Workplace Safety Certification',
  'Agile & Scrum Methodology',
  'Data Analytics with Python',
  'Effective Communication Skills',
  'Project Management Professional',
  'Customer Service Excellence',
  'Cloud Computing Fundamentals (AWS)',
  'Risk Management Framework',
  'Brand Strategy & Positioning',
  'Lean Six Sigma Green Belt',
  'Cybersecurity Awareness Training',
  'Business Process Improvement',
  'HR Analytics & People Data',
  'Tax Planning & Compliance',
  'Social Media Marketing Strategy',
  'Supply Chain Optimization',
  'Machine Learning Fundamentals',
  'Conflict Resolution & Mediation',
  'Financial Statement Analysis',
  'Content Marketing Strategy',
  'ISO 9001 Quality Management',
  'TypeScript Advanced Patterns',
  'Emotional Intelligence Training',
  'Corporate Finance Essentials',
  'SEO & SEM Optimization',
  'Inventory Management System',
  'API Design & Development',
  'Negotiation Skills Workshop',
  'Budgeting & Forecasting',
  'Influencer Marketing Campaign',
  'Occupational Health & Safety',
  'Microservices Architecture',
  'Time Management & Productivity',
  'IFRS Accounting Standards',
  'E-Commerce Strategy',
  'Vendor Management & Procurement',
  'Docker & Kubernetes Training',
  'Public Speaking Mastery',
  'Internal Audit Techniques',
  'Performance Marketing Analytics',
  'Emergency Response Training',
  'System Design Patterns',
  'Coaching & Mentoring Skills',
  'Mergers & Acquisitions Basics',
  'Growth Hacking Strategies',
  'Quality Assurance Methodology',
]

const requesterData = [
  { id: 'emp-001', name: 'Budi Santoso', dept: 'Engineering' as Department },
  { id: 'emp-002', name: 'Siti Rahayu', dept: 'HR' as Department },
  { id: 'emp-003', name: 'Ahmad Fauzi', dept: 'Finance' as Department },
  { id: 'emp-004', name: 'Dewi Kusuma', dept: 'Marketing' as Department },
  { id: 'emp-005', name: 'Rizki Pratama', dept: 'Operations' as Department },
  { id: 'emp-006', name: 'Hendra Wijaya', dept: 'Engineering' as Department },
  { id: 'emp-007', name: 'Ratna Sari', dept: 'Finance' as Department },
  { id: 'emp-008', name: 'Indra Gunawan', dept: 'Marketing' as Department },
  { id: 'emp-009', name: 'Yuni Astuti', dept: 'Operations' as Department },
  { id: 'emp-010', name: 'Bambang Susilo', dept: 'HR' as Department },
]

const picData = [
  { id: 'emp-016', name: 'Nisa Maharani' },
  { id: 'emp-021', name: 'Hadi Kurniawan' },
  { id: 'emp-002', name: 'Siti Rahayu' },
]

const locations = ['Jakarta Office', 'Surabaya Office', 'Online/Virtual', 'Bandung Training Center', 'Bali Resort', 'External Venue - Jakarta']

const vendors = ['Prasetya Mulya Business School', 'MarkPlus Institute', 'Proxsis Group', 'Lembaga Manajemen FE UI', 'PT Wahana Prestasi Abadi', 'Online Platform - Coursera', 'Online Platform - Udemy', 'Inhouse Training Team']

function generateDate(daysOffset: number): string {
  const d = new Date()
  d.setDate(d.getDate() + daysOffset)
  return d.toISOString().split('T')[0]
}

function generatePastDate(daysOffset: number): string {
  const d = new Date()
  d.setDate(d.getDate() - daysOffset)
  return d.toISOString()
}

export const trainingRequests: TrainingRequest[] = Array.from({ length: 100 }, (_, i) => {
  const idx = i % 10
  const titleIdx = i % trainingTitles.length
  const statusIdx = i % statuses.length
  const status = statuses[statusIdx]
  const requester = requesterData[idx]
  const pic = picData[i % 3]
  const priority = priorities[i % 4]
  const trainingType = trainingTypes[i % 7]
  const department = departments[i % 5]

  const approvals = [
    {
      id: `appr-${i}-1`,
      approverId: 'emp-006',
      approverName: 'Hendra Wijaya',
      approverRole: 'Direct Manager',
      status: (['in_progress', 'completed', 'assigned', 'training_review'].includes(status) ? 'approved' :
               status === 'rejected' ? 'rejected' :
               status === 'manager_approval' ? 'pending' : 'pending') as 'pending' | 'approved' | 'rejected' | 'revision_requested',
      comment: ['in_progress', 'completed', 'assigned', 'training_review'].includes(status) ? 'Disetujui. Training ini sangat relevan untuk pengembangan tim.' : undefined,
      timestamp: ['in_progress', 'completed', 'assigned', 'training_review'].includes(status) ? generatePastDate(20) : undefined,
      order: 1,
    },
    {
      id: `appr-${i}-2`,
      approverId: 'emp-021',
      approverName: 'Hadi Kurniawan',
      approverRole: 'Training Admin',
      status: (['in_progress', 'completed', 'assigned'].includes(status) ? 'approved' :
               status === 'rejected' ? 'rejected' :
               status === 'training_review' ? 'pending' : 'pending') as 'pending' | 'approved' | 'rejected' | 'revision_requested',
      comment: ['in_progress', 'completed', 'assigned'].includes(status) ? 'Budget dan vendor telah diverifikasi.' : undefined,
      timestamp: ['in_progress', 'completed', 'assigned'].includes(status) ? generatePastDate(15) : undefined,
      order: 2,
    },
  ]

  const comments = [
    {
      id: `cmt-${i}-1`,
      authorId: requester.id,
      authorName: requester.name,
      authorRole: 'Requester',
      content: 'Mohon persetujuan untuk training ini. Sangat dibutuhkan oleh tim kami.',
      createdAt: generatePastDate(25),
      isInternal: false,
    },
    ...(status !== 'draft' && status !== 'submitted' ? [{
      id: `cmt-${i}-2`,
      authorId: 'emp-006',
      authorName: 'Hendra Wijaya',
      authorRole: 'Manager',
      content: 'Training ini aligned dengan roadmap pengembangan Q4. Saya mendukung request ini.',
      createdAt: generatePastDate(18),
      isInternal: false,
    }] : []),
  ]

  const activityLog = [
    {
      id: `act-${i}-1`,
      action: 'request_created',
      description: 'Training request dibuat',
      userId: requester.id,
      userName: requester.name,
      timestamp: generatePastDate(30),
      metadata: {},
    },
    ...(status !== 'draft' ? [{
      id: `act-${i}-2`,
      action: 'request_submitted',
      description: 'Request disubmit untuk approval',
      userId: requester.id,
      userName: requester.name,
      timestamp: generatePastDate(25),
      metadata: {},
    }] : []),
    ...(['manager_approval', 'training_review', 'assigned', 'in_progress', 'completed'].includes(status) ? [{
      id: `act-${i}-3`,
      action: 'manager_approved',
      description: 'Disetujui oleh Manager',
      userId: 'emp-006',
      userName: 'Hendra Wijaya',
      timestamp: generatePastDate(20),
      metadata: {},
    }] : []),
    ...(status === 'rejected' ? [{
      id: `act-${i}-r`,
      action: 'request_rejected',
      description: 'Request ditolak',
      userId: 'emp-006',
      userName: 'Hendra Wijaya',
      timestamp: generatePastDate(18),
      metadata: { reason: 'Budget tidak tersedia untuk periode ini' },
    }] : []),
    ...(['assigned', 'in_progress', 'completed'].includes(status) ? [{
      id: `act-${i}-4`,
      action: 'training_assigned',
      description: `PIC ditugaskan: ${pic.name}`,
      userId: pic.id,
      userName: pic.name,
      timestamp: generatePastDate(12),
      metadata: {},
    }] : []),
    ...(status === 'in_progress' || status === 'completed' ? [{
      id: `act-${i}-5`,
      action: 'training_started',
      description: 'Training dimulai',
      userId: pic.id,
      userName: pic.name,
      timestamp: generatePastDate(5),
      metadata: {},
    }] : []),
    ...(status === 'completed' ? [{
      id: `act-${i}-6`,
      action: 'training_completed',
      description: 'Training berhasil diselesaikan',
      userId: pic.id,
      userName: pic.name,
      timestamp: generatePastDate(1),
      metadata: {},
    }] : []),
  ]

  return {
    id: `req-${String(i + 1).padStart(3, '0')}`,
    requestNumber: `TSR-2024-${String(i + 1).padStart(4, '0')}`,
    title: trainingTitles[titleIdx],
    department,
    requesterId: requester.id,
    requesterName: requester.name,
    trainingType,
    priority,
    status,
    expectedDate: generateDate(30 + i),
    endDate: generateDate(32 + i),
    location: locations[i % locations.length],
    budget: (Math.floor(Math.random() * 20) + 5) * 1000000,
    description: `Program pelatihan ${trainingTitles[titleIdx]} dirancang untuk meningkatkan kompetensi karyawan departemen ${department} dalam menghadapi tantangan bisnis yang semakin dinamis. Training ini akan mencakup teori dan praktik langsung yang relevan dengan kebutuhan operasional perusahaan.`,
    objectives: [
      `Meningkatkan pemahaman tentang ${trainingTitles[titleIdx].split(' ').slice(0, 3).join(' ')}`,
      'Mengaplikasikan pengetahuan baru dalam pekerjaan sehari-hari',
      'Meningkatkan produktivitas dan efisiensi kerja tim',
      'Membangun network dengan profesional di bidang yang sama',
    ],
    participants: requesterData.slice(0, (i % 5) + 2).map(r => r.id),
    participantCount: (i % 5) + 2,
    attachments: i % 3 === 0 ? [
      {
        id: `att-${i}-1`,
        name: 'Training_Proposal.pdf',
        size: 2048000,
        type: 'application/pdf',
        url: '#',
        uploadedAt: generatePastDate(28),
        uploadedBy: requester.name,
      },
    ] : [],
    approvals,
    comments,
    activityLog,
    picId: ['assigned', 'in_progress', 'completed'].includes(status) ? pic.id : undefined,
    picName: ['assigned', 'in_progress', 'completed'].includes(status) ? pic.name : undefined,
    createdAt: generatePastDate(30),
    updatedAt: generatePastDate(1),
    submittedAt: status !== 'draft' ? generatePastDate(25) : undefined,
    completedAt: status === 'completed' ? generatePastDate(1) : undefined,
    rejectedAt: status === 'rejected' ? generatePastDate(18) : undefined,
    rejectionReason: status === 'rejected' ? 'Budget training periode ini sudah melebihi alokasi yang tersedia. Silakan ajukan kembali pada kuartal berikutnya.' : undefined,
    vendor: vendors[i % vendors.length],
    trainingProvider: vendors[i % vendors.length],
  }
})
