import { CreateConceptDTO, CreateKeywordDTO, CreateRuleDTO, CreateSuggestionDTO, ValidationResult } from '../types';
import { ConceptEngine } from './ConceptEngine';
import { KeywordEngine } from './KeywordEngine';
import { RuleEngine } from './RuleEngine';
import { SuggestionEngine } from './SuggestionEngine';

/**
 * ValidationEngine: Validates all data integrity
 * Checks concepts, keywords, rules, and suggestions
 */
export class ValidationEngine {
  constructor(
    private conceptEngine: ConceptEngine,
    private keywordEngine: KeywordEngine,
    private ruleEngine: RuleEngine,
    private suggestionEngine: SuggestionEngine
  ) {}

  /**
   * Validate a concept
   */
  validateConcept(dto: CreateConceptDTO): ValidationResult {
    return this.conceptEngine.validate(dto);
  }

  /**
   * Validate a keyword
   */
  validateKeyword(dto: CreateKeywordDTO): ValidationResult {
    const keywordValidation = this.keywordEngine.validate(dto);

    // Check if concept exists
    if (dto.concept_id) {
      const concept = this.conceptEngine.getById(dto.concept_id);
      if (!concept) {
        keywordValidation.errors.push({
          field: 'concept_id',
          message: 'Referenced concept does not exist',
          code: 'MISSING_CONCEPT',
        });
        keywordValidation.isValid = false;
      }
    }

    return keywordValidation;
  }

  /**
   * Validate a rule
   */
  validateRule(dto: CreateRuleDTO): ValidationResult {
    const ruleValidation = this.ruleEngine.validate(dto);

    // Check if all condition concepts exist
    for (const conceptId of dto.condition.concepts) {
      const concept = this.conceptEngine.getById(conceptId);
      if (!concept) {
        ruleValidation.errors.push({
          field: 'condition.concepts',
          message: `Concept "${conceptId}" does not exist`,
          code: 'MISSING_CONCEPT',
        });
        ruleValidation.isValid = false;
      }
    }

    // Check if target concept exists
    if (dto.consequence.targetConcept) {
      const concept = this.conceptEngine.getById(dto.consequence.targetConcept);
      if (!concept) {
        ruleValidation.errors.push({
          field: 'consequence.targetConcept',
          message: 'Target concept does not exist',
          code: 'MISSING_CONCEPT',
        });
        ruleValidation.isValid = false;
      }
    }

    // Check for conflicts
    const conflicts = this.ruleEngine.findConflicts();
    if (conflicts.length > 0) {
      ruleValidation.warnings.push({
        field: 'consequence',
        message: `This rule may conflict with ${conflicts.length} existing rule(s)`,
        severity: 'high',
      });
    }

    return ruleValidation;
  }

  /**
   * Validate a suggestion
   */
  validateSuggestion(dto: CreateSuggestionDTO): ValidationResult {
    const suggestionValidation = this.suggestionEngine.validate(dto);

    // Check if related concept exists (if specified)
    if (dto.relatedConcept) {
      const concept = this.conceptEngine.getById(dto.relatedConcept);
      if (!concept) {
        suggestionValidation.warnings.push({
          field: 'relatedConcept',
          message: 'Referenced concept does not exist',
          severity: 'medium',
        });
      }
    }

    return suggestionValidation;
  }

  /**
   * Check system consistency
   */
  checkSystemConsistency() {
    const issues: Array<{
      type: string;
      severity: 'low' | 'medium' | 'high';
      message: string;
    }> = [];

    // Check for orphaned keywords
    const concepts = new Set(this.conceptEngine.getAll().map((c) => c.id));
    const keywords = this.keywordEngine.getAll();

    for (const keyword of keywords) {
      if (!concepts.has(keyword.concept_id)) {
        issues.push({
          type: 'orphaned_keyword',
          severity: 'high',
          message: `Keyword "${keyword.word}" references non-existent concept ${keyword.concept_id}`,
        });
      }
    }

    // Check for rule conflicts
    const conflicts = this.ruleEngine.findConflicts();
    if (conflicts.length > 0) {
      issues.push({
        type: 'rule_conflicts',
        severity: 'high',
        message: `Found ${conflicts.length} conflicting rule(s)`,
      });
    }

    // Check for orphaned rules
    const allConcepts = new Set(this.conceptEngine.getAll().map((c) => c.id));
    const rules = this.ruleEngine.getAll();

    for (const rule of rules) {
      for (const conceptId of rule.condition.concepts) {
        if (!allConcepts.has(conceptId)) {
          issues.push({
            type: 'orphaned_rule',
            severity: 'high',
            message: `Rule "${rule.name}" references non-existent concept ${conceptId}`,
          });
        }
      }

      if (rule.consequence.targetConcept && !allConcepts.has(rule.consequence.targetConcept)) {
        issues.push({
          type: 'orphaned_rule',
          severity: 'high',
          message: `Rule "${rule.name}" targets non-existent concept ${rule.consequence.targetConcept}`,
        });
      }
    }

    // Check for duplicate keywords in same concept
    const keywordsByConceptAndWord = new Map<string, Map<string, number>>();

    for (const keyword of keywords) {
      if (!keywordsByConceptAndWord.has(keyword.concept_id)) {
        keywordsByConceptAndWord.set(keyword.concept_id, new Map());
      }

      const wordMap = keywordsByConceptAndWord.get(keyword.concept_id)!;
      const count = wordMap.get(keyword.word.toLowerCase()) || 0;
      wordMap.set(keyword.word.toLowerCase(), count + 1);
    }

    for (const [conceptId, wordMap] of keywordsByConceptAndWord) {
      for (const [word, count] of wordMap) {
        if (count > 1) {
          issues.push({
            type: 'duplicate_keyword',
            severity: 'low',
            message: `Concept "${conceptId}" has ${count} instances of keyword "${word}"`,
          });
        }
      }
    }

    return issues;
  }

  /**
   * Get validation summary
   */
  getValidationSummary() {
    const consistency = this.checkSystemConsistency();

    return {
      totalIssues: consistency.length,
      criticalIssues: consistency.filter((i) => i.severity === 'high').length,
      warnings: consistency.filter((i) => i.severity === 'medium').length,
      info: consistency.filter((i) => i.severity === 'low').length,
      issues: consistency,
    };
  }

  /**
   * Suggest fixes for data integrity issues
   */
  suggestFixes() {
    const summary = this.getValidationSummary();
    const suggestions: Array<{
      issue: string;
      suggestion: string;
      action: string;
    }> = [];

    for (const issue of summary.issues) {
      if (issue.type === 'orphaned_keyword') {
        suggestions.push({
          issue: issue.message,
          suggestion: 'Remove or update the keyword to reference an existing concept',
          action: 'DELETE_KEYWORD',
        });
      }

      if (issue.type === 'orphaned_rule') {
        suggestions.push({
          issue: issue.message,
          suggestion: 'Remove or update the rule to reference existing concepts',
          action: 'DELETE_RULE',
        });
      }

      if (issue.type === 'duplicate_keyword') {
        suggestions.push({
          issue: issue.message,
          suggestion: 'Remove duplicate keywords and keep the one with highest weight',
          action: 'MERGE_KEYWORDS',
        });
      }
    }

    return suggestions;
  }
}
