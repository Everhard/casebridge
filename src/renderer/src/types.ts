export {
  RELATIONS,
  type CaseStatus,
  type CriminalCase,
  type PersonCase,
  type Relation,
  type Sex
} from '../../shared/cases'
import type { CaseStatus } from '../../shared/cases'

export type StatusFilter = CaseStatus | 'all'

export type ViewMode = 'table' | 'grid'

/** Pages reachable from the sidebar. */
export type Page = 'overview' | 'registry' | 'settings'

export type SortKey = 'ua' | 'code' | 'date' | 'place' | 'status' | 'upd'
