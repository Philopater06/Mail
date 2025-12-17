/**
 * Email filter rule
 */
export interface FilterRule {
  id: string;
  name: string;
  isActive: boolean;
  conditions: FilterCondition[];
  action: FilterAction;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Filter condition
 */
export interface FilterCondition {
  field: 'sender' | 'subject' | 'body' | 'recipients';
  operator: 'contains' | 'equals' | 'startsWith' | 'endsWith';
  value: string;
}

/**
 * Filter action
 */
export interface FilterAction {
  type: 'move' | 'markAsRead' | 'star' | 'delete';
  targetFolderId?: string; // Required for 'move' action
}

/**
 * Create filter rule request
 */
export interface CreateFilterRuleRequest {
  name: string;
  conditions: FilterCondition[];
  action: FilterAction;
}

/**
 * Update filter rule request
 */
export interface UpdateFilterRuleRequest {
  name?: string;
  isActive?: boolean;
  conditions?: FilterCondition[];
  action?: FilterAction;
}
