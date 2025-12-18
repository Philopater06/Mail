
export interface FilterRule {
  id: string;
  name: string;
  isActive: boolean;
  conditions: FilterCondition[];
  action: FilterAction;
  createdAt: Date;
  updatedAt: Date;
}

export interface FilterCondition {
  field: 'sender' | 'subject' | 'body' | 'recipients';
  operator: 'contains' | 'equals' | 'startsWith' | 'endsWith';
  value: string;
}

export interface FilterAction {
  type: 'move' | 'markAsRead' | 'star' | 'delete';
  targetFolderId?: string; // Required for 'move' action
}

export interface CreateFilterRuleRequest {
  name: string;
  conditions: FilterCondition[];
  action: FilterAction;
}

export interface UpdateFilterRuleRequest {
  name?: string;
  isActive?: boolean;
  conditions?: FilterCondition[];
  action?: FilterAction;
}
