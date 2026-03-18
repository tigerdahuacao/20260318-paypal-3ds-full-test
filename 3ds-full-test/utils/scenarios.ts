export type IconName = 'check' | 'alert-circle' | 'x' | 'shield' | 'info' | 'loader' | 'ban' | 'shield-x' | 'shield-off'

export type ScenarioGroup = 'liability-possible' | 'enrollment-issue' | 'do-not-continue'

export interface TestCardInfo {
  visa: string
  mastercard: string
  description: string
}

export interface ThreeDSScenario {
  id: string
  caseNumber: number
  status: string
  name: string
  description: string
  iconName: IconName
  iconColor: string
  bgColor: string
  borderColor: string
  liabilityShift: 'POSSIBLE' | 'NO' | 'UNKNOWN'
  enrollmentStatus: 'Y' | 'N' | 'U' | 'B'
  authenticationStatus: 'Y' | 'A' | 'N' | 'C' | 'U' | 'R' | 'P' | 'B' | null
  recommendation: string
  details: string
  testCard: TestCardInfo
  group: ScenarioGroup
  isChallenge: boolean
}

// Group 1: liability_shift: POSSIBLE
const GROUP_POSSIBLE: ThreeDSScenario[] = [
  {
    id: 'case-1',
    caseNumber: 1,
    status: 'POSSIBLE-Y-Y(Fric)',
    name: ' Successful Frictionless Authentication',
    description: '持卡人已成功通过 3DS 无摩擦验证，无需用户输入短信、验证码、密码, 后台静默验证、无感通过, 交易可安全进行',
    iconName: 'check',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    bgColor: 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/50',
    borderColor: 'border-emerald-200 dark:border-emerald-800',
    liabilityShift: 'POSSIBLE',
    enrollmentStatus: 'Y',
    authenticationStatus: 'Y',
    recommendation: 'Continue with authorization.',
    details: '持卡人已成功完成 3D Secure 无摩擦验证流程。发卡行确认持卡人身份有效，交易责任将转移至发卡行。这是最理想的验证结果。',
    testCard: {
      visa: '4868719196829038',
      mastercard: '5329879707824603',
      description: 'Test Case 1: Successful Frictionless Authentication',
    },
    group: 'liability-possible',
    isChallenge: false,
  },
  {
    id: 'case-3',
    caseNumber: 3,
    status: 'POSSIBLE-Y-A',
    name: 'Attempts Stand-In Frictionless Authentication',
    description: '已尝试验证但发卡行未完全参与',
    iconName: 'alert-circle',
    iconColor: 'text-amber-600 dark:text-amber-400',
    bgColor: 'bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/50 dark:hover:bg-amber-900/50',
    borderColor: 'border-amber-200 dark:border-amber-800',
    liabilityShift: 'POSSIBLE',
    enrollmentStatus: 'Y',
    authenticationStatus: 'A',
    recommendation: 'Continue with authorization.',
    details: '验证已尝试执行，属于 Attempts Stand-In 情况。发卡行未完全参与但验证系统已记录尝试。在某些情况下仍可获得责任转移保护。',
    testCard: {
      visa: '4868719581920723',
      mastercard: '5329879715396727',
      description: 'Test Case 3: Attempts Stand-In Frictionless Authentication',
    },
    group: 'liability-possible',
    isChallenge: false,
  },
  {
    id: 'case-7',
    caseNumber: 7,
    status: 'POSSIBLE-Y-Y(Chg)',
    name: 'Successful Step-up Authentication',
    description: '挑战验证成功',
    iconName: 'shield',
    iconColor: 'text-blue-600 dark:text-blue-400',
    bgColor: 'bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/50 dark:hover:bg-blue-900/50',
    borderColor: 'border-blue-200 dark:border-blue-800',
    liabilityShift: 'POSSIBLE',
    enrollmentStatus: 'Y',
    authenticationStatus: 'Y',
    recommendation: 'Continue with authorization.',
    details: '持卡人已完成 Step-Up 挑战验证（如短信验证码、生物识别等）并成功通过。交易责任将转移至发卡行。',
    testCard: {
      visa: '4868719166101368',
      mastercard: '5329879735316929',
      description: 'Test Case 7: Successful Step-up Authentication',
    },
    group: 'liability-possible',
    isChallenge: true,
  },
]

// Group 2: enrollment_status: N, U, B & liability_shift: NO
const GROUP_ENROLLMENT_ISSUE: ThreeDSScenario[] = [
  {
    id: 'case-4',
    caseNumber: 4,
    status: 'NO-Y-U(Fric)',
    name: 'Unavailable Frictionless Authentication',
    description: '无法完成 3DS 验证',
    iconName: 'info',
    iconColor: 'text-gray-600 dark:text-gray-400',
    bgColor: 'bg-gray-50 hover:bg-gray-100 dark:bg-gray-900/50 dark:hover:bg-gray-800/50',
    borderColor: 'border-gray-200 dark:border-gray-700',
    liabilityShift: 'NO',
    enrollmentStatus: 'Y',
    authenticationStatus: 'U',
    recommendation: 'Do not continue with authorization. Request cardholder to retry.',
    details: '由于技术问题或其他原因，无法完成 3DS 验证。发卡行系统可能不可用或超时。商户需自行承担交易风险。',
    testCard: {
      visa: '4868719033482561',
      mastercard: '5329879705777613',
      description: 'Test Case 4: Unavailable Frictionless Authentication',
    },
    group: 'enrollment-issue',
    isChallenge: false,
  },
  {
    id: 'case-6',
    caseNumber: 6,
    status: 'NO-U-NULL',
    name: 'Authentication Not Available on Lookup',
    description: '3DS 查找时验证不可用',
    iconName: 'ban',
    iconColor: 'text-slate-600 dark:text-slate-400',
    bgColor: 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/50 dark:hover:bg-slate-800/50',
    borderColor: 'border-slate-200 dark:border-slate-700',
    liabilityShift: 'NO',
    enrollmentStatus: 'U',
    authenticationStatus: null,
    recommendation: 'Continue with authorization.',
    details: '在 3DS 查找阶段，验证服务不可用。enrollment_status 为 U，没有返回 authentication_status。交易可以继续，但商户将承担欺诈相关责任。',
    testCard: {
      visa: '4868719488651967',
      mastercard: '5329879714462553',
      description: 'Test Case 6: Authentication Not Available on Lookup',
    },
    group: 'enrollment-issue',
    isChallenge: false,
  },
  {
    id: 'case-9',
    caseNumber: 9,
    status: 'NO-Y-U(Chg)',
    name: 'Step-Up Authentication is Unavailable',
    description: 'Step-Up 验证流程不可用',
    iconName: 'info',
    iconColor: 'text-gray-600 dark:text-gray-400',
    bgColor: 'bg-gray-50 hover:bg-gray-100 dark:bg-gray-900/50 dark:hover:bg-gray-800/50',
    borderColor: 'border-gray-200 dark:border-gray-700',
    liabilityShift: 'NO',
    enrollmentStatus: 'Y',
    authenticationStatus: 'U',
    recommendation: 'Do not continue with authorization. Request cardholder to retry.',
    details: 'Step-Up 挑战验证流程由于技术原因不可用。可能是发卡行系统问题或网络超时。商户需自行评估风险。',
    testCard: {
      visa: '4868719557718580',
      mastercard: '5329879734808405',
      description: 'Test Case 9: Step-Up Authentication is Unavailable',
    },
    group: 'enrollment-issue',
    isChallenge: true,
  },
]

// Group 3: Other NO cases (authentication failed/unavailable/rejected)
const GROUP_AUTH_FAILED: ThreeDSScenario[] = [
  {
    id: 'case-2',
    caseNumber: 2,
    status: 'NO-Y-N',
    name: 'Failed Frictionless Authentication',
    description: '持卡人未通过 3DS 无摩擦验证',
    iconName: 'x',
    iconColor: 'text-red-600 dark:text-red-400',
    bgColor: 'bg-red-50 hover:bg-red-100 dark:bg-red-950/50 dark:hover:bg-red-900/50',
    borderColor: 'border-red-200 dark:border-red-800',
    liabilityShift: 'NO',
    enrollmentStatus: 'Y',
    authenticationStatus: 'N',
    recommendation: 'Do not continue with authorization.',
    details: '持卡人未能通过 3D Secure 无摩擦验证。这可能意味着持卡人无法证明其身份，或存在欺诈风险。强烈建议不要继续处理此交易。',
    testCard: {
      visa: '4868719158130060',
      mastercard: '5329879769571910',
      description: 'Test Case 2: Failed Frictionless Authentication',
    },
    group: 'do-not-continue',
    isChallenge: false,
  },

  {
    id: 'case-5',
    caseNumber: 5,
    status: 'NO-Y-R(Fric)',
    name: 'Rejected Frictionless Authentication',
    description: '3DS 验证被发卡行拒绝',
    iconName: 'shield-x',
    iconColor: 'text-orange-600 dark:text-orange-400',
    bgColor: 'bg-orange-50 hover:bg-orange-100 dark:bg-orange-950/50 dark:hover:bg-orange-900/50',
    borderColor: 'border-orange-200 dark:border-orange-800',
    liabilityShift: 'NO',
    enrollmentStatus: 'Y',
    authenticationStatus: 'R',
    recommendation: 'Do not continue with authorization.',
    details: '发卡行明确拒绝了 3DS 验证请求。这通常表示发卡行认为该交易存在高风险。强烈建议不要继续处理。',
    testCard: {
      visa: '4868719081564153',
      mastercard: '5319541865518409',
      description: 'Test Case 5: Rejected Frictionless Authentication',
    },
    group: 'do-not-continue',
    isChallenge: false,
  },
  {
    id: 'case-8',
    caseNumber: 8,
    status: 'NO-Y-N(Chg)',
    name: 'Failed Step-Up Authentication',
    description: '持卡人未能完成挑战验证',
    iconName: 'shield-off',
    iconColor: 'text-red-600 dark:text-red-400',
    bgColor: 'bg-red-50 hover:bg-red-100 dark:bg-red-950/50 dark:hover:bg-red-900/50',
    borderColor: 'border-red-200 dark:border-red-800',
    liabilityShift: 'NO',
    enrollmentStatus: 'Y',
    authenticationStatus: 'N',
    recommendation: '	Do not continue with authorization.',
    details: '持卡人在 Step-Up 挑战流程中验证失败。可能是输入了错误的验证码或未能完成生物识别验证。建议拒绝该交易。',
    testCard: {
      visa: '4868719181895556',
      mastercard: '5329879768013724',
      description: 'Test Case 8: Failed Step-Up Authentication',
    },
    group: 'do-not-continue',
    isChallenge: true,
  },

]

export const SCENARIO_GROUPS = {
  'liability-possible': {
    label: '责任转移-发卡行',
    description: 'liability_shift: POSSIBLE',
    scenarios: GROUP_POSSIBLE,
  },
  'enrollment-issue': {
    label: '发卡行无3DS, 没有Auth status',
    description: 'enrollment_status: N/U/B/Null',
    scenarios: GROUP_ENROLLMENT_ISSUE,
  },
  'do-not-continue': {
    label: '其他',
    description: 'Do not continue',
    scenarios: GROUP_AUTH_FAILED,
  },
}

export const SCENARIOS: ThreeDSScenario[] = [
  ...GROUP_POSSIBLE,
  ...GROUP_ENROLLMENT_ISSUE,
  ...GROUP_AUTH_FAILED,
]

export function getScenarioByStatus(status: string): ThreeDSScenario | undefined {
  return SCENARIOS.find((s) => s.status === status)
}

export function getScenarioById(id: string): ThreeDSScenario | undefined {
  return SCENARIOS.find((s) => s.id === id)
}
