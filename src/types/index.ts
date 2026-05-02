// ============================================================================
// TYPE DEFINITIONS - Knowledge Builder System
// ============================================================================

/**
 * Core entity: Represents a semantic concept in the knowledge graph
 * Examples: "request_knowledge", "forbidding", "obligatory_action"
 */
export interface Concept {
  id: string;
  name: string; // Unique identifier
  description: string; // Arabic description
  category: 'action' | 'state' | 'rule' | 'entity' | 'relationship';
  keywords: string[]; // Associated keyword IDs
  rules: string[]; // Associated rule IDs
  weight?: number; // Importance score (0-1)
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Core entity: Links words/phrases to concepts with confidence scores
 * Examples: "يسأل" -> request_knowledge (0.95), "استفسر" -> request_knowledge (0.88)
 */
export interface Keyword {
  id: string;
  word: string; // The actual word/phrase
  concept_id: string; // Reference to Concept
  weight: number; // Confidence score (0-1)
  language: 'ar' | 'en'; // Language code
  variations?: string[]; // Morphological variations
  examples?: string[]; // Usage examples
  frequency?: number; // Occurrence count
  source?: 'manual' | 'suggestion' | 'lexicon' | 'corpus';
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Core entity: Logical rules that govern concept relationships
 * Examples: "IF concept_A AND concept_B THEN concept_C"
 */
export interface Rule {
  id: string;
  name: string;
  description: string;
  condition: RuleCondition; // IF clause
  consequence: RuleConsequence; // THEN clause
  priority?: number; // Execution priority (0-100)
  enabled: boolean; // Is rule active?
  confidence?: number; // How sure are we? (0-1)
  source?: 'manual' | 'inferred' | 'islamic_source';
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Represents the IF clause in a rule
 */
export interface RuleCondition {
  operator: 'AND' | 'OR' | 'NOT';
  concepts: string[]; // Concept IDs
  logic?: {
    minimumConcepts?: number; // For OR: how many must match?
    exactMatch?: boolean; // Must all be present?
  };
}

/**
 * Represents the THEN clause in a rule
 */
export interface RuleConsequence {
  action: 'permit' | 'forbid' | 'recommend' | 'tag' | 'link';
  targetConcept?: string; // Concept ID to apply action to
  confidence: number; // Confidence of consequence (0-1)
  metadata?: Record<string, any>;
}

/**
 * System suggestion for human validation (Human-in-the-loop)
 * The system proposes, human validates
 */
export interface Suggestion {
  id: string;
  type: 'keyword' | 'concept' | 'rule' | 'relationship';
  content: string; // The suggested item
  description?: string;
  confidence: number; // Confidence score (0-1)
  reason?: string; // Why was this suggested?
  relatedConcept?: string; // Concept ID it might belong to
  status: 'pending' | 'approved' | 'rejected';
  votes?: {
    approve: number;
    reject: number;
  };
  approvedBy?: string; // User ID who approved
  rejectedBy?: string; // User ID who rejected
  reviewedAt?: Date;
  source?: 'auto_suggest' | 'similarity' | 'morphology' | 'corpus';
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Validation result for operations
 */
export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  suggestions: string[];
}

export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface ValidationWarning {
  field: string;
  message: string;
  severity: 'low' | 'medium' | 'high';
}

// ============================================================================
// DTO (Data Transfer Objects)
// ============================================================================

export interface CreateConceptDTO {
  name: string;
  description: string;
  category: 'action' | 'state' | 'rule' | 'entity' | 'relationship';
  keywords?: string[];
  weight?: number;
}

export interface UpdateConceptDTO extends Partial<CreateConceptDTO> {
  name?: string;
}

export interface CreateKeywordDTO {
  word: string;
  concept_id: string;
  weight: number;
  language: 'ar' | 'en';
  variations?: string[];
  examples?: string[];
}

export interface UpdateKeywordDTO extends Partial<CreateKeywordDTO> {}

export interface CreateRuleDTO {
  name: string;
  description: string;
  condition: RuleCondition;
  consequence: RuleConsequence;
  priority?: number;
}

export interface UpdateRuleDTO extends Partial<CreateRuleDTO> {}

export interface CreateSuggestionDTO {
  type: 'keyword' | 'concept' | 'rule' | 'relationship';
  content: string;
  confidence: number;
  relatedConcept?: string;
  reason?: string;
}

// ============================================================================
// Query/Filter Types
// ============================================================================

export interface KeywordQuery {
  concept_id?: string;
  language?: 'ar' | 'en';
  minWeight?: number;
  maxWeight?: number;
  source?: 'manual' | 'suggestion' | 'lexicon' | 'corpus';
  limit?: number;
  offset?: number;
}

export interface RuleQuery {
  enabled?: boolean;
  priority?: number;
  source?: 'manual' | 'inferred' | 'islamic_source';
  limit?: number;
  offset?: number;
}

export interface SuggestionQuery {
  type?: 'keyword' | 'concept' | 'rule' | 'relationship';
  status?: 'pending' | 'approved' | 'rejected';
  minConfidence?: number;
  relatedConcept?: string;
  limit?: number;
  offset?: number;
}

// ============================================================================
// API Response Types
// ============================================================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code: string;
  };
  metadata?: {
    timestamp: Date;
    requestId: string;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

export interface SystemStats {
  totalConcepts: number;
  totalKeywords: number;
  totalRules: number;
  totalSuggestions: number;
  pendingSuggestions: number;
  approvedSuggestions: number;
  rejectedSuggestions: number;
  activeRules: number;
  lastUpdated: Date;
}

// ============================================================================
// Search Types
// ============================================================================

export interface SearchResult {
  concepts: Concept[];
  keywords: Keyword[];
  matchScore: number;
}

export interface ConceptMatch {
  concept: Concept;
  matchingKeywords: Keyword[];
  relevanceScore: number;
}
