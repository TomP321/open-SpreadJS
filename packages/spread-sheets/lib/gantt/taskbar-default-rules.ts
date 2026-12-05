import { Collection } from './collection.ts';
import type { Task } from './project.ts';
import { TaskbarStyleRule } from './taskbar-style-rule.ts';

/** A rule whose `match` callback is a predicate over the task. */
class PredicateTaskbarStyleRule extends TaskbarStyleRule {
  constructor(
    name: string,
    private readonly condition: (task: Task) => boolean,
    style: Record<string, unknown>,
  ) {
    super(name);
    this.style = { taskbarStyle: style };
  }
  override match(task: Task): boolean {
    return this.condition(task);
  }
}

const isRoot = (task: Task): boolean => task.taskNumber === 0;
const isAutoLeaf = (task: Task): boolean =>
  task.mode === 'Auto' && !task.isSummary;
const isManualLeaf = (task: Task): boolean =>
  task.mode === 'Manual' && !task.isSummary;
const hasDate = (value: Date | null | undefined): value is Date =>
  value !== undefined && value !== null;
const hasDates = (task: Task): boolean =>
  hasDate(task.start) && hasDate(task.finish);
const hasOnly = (task: Task, field: 'start' | 'finish'): boolean => {
  const other = field === 'start' ? 'finish' : 'start';
  return hasDate(task[field]) && !hasDate(task[other]) && task.duration == null;
};
const hasDuration = (task: Task): boolean => task.duration != null;

/**
 * Creates the 15 built-in task bar style rules in trial order with trial-observed styles
 * (read from the public `taskStyleRules.toJSON()`) and predicates inferred from calling the
 * public `match` method on the trial with a fixture project.
 */
export function createDefaultTaskStyleRules(): Collection<TaskbarStyleRule> {
  const rules: TaskbarStyleRule[] = [
    new PredicateTaskbarStyleRule(
      'task',
      (task) => isAutoLeaf(task) && !task.isMilestone,
      {
        middlePattern: 'solidFill',
        middleShape: 'rectangleBar',
        middleColor: '#8abbed',
      },
    ),
    new PredicateTaskbarStyleRule(
      'milestone',
      (task) => isAutoLeaf(task) && task.isMilestone === true,
      {
        startColor: '#636363',
        startShape: 'diamond',
        startType: 'solid',
        rightText: 'finish',
      },
    ),
    new PredicateTaskbarStyleRule(
      'summary',
      (task) => task.isSummary && !isRoot(task) && task.mode === 'Auto',
      {
        startColor: '#545454',
        startShape: 'lineShape',
        startType: 'solid',
        middleColor: '#545454',
        middlePattern: 'solidFill',
        middleShape: 'lineTop',
        endShape: 'lineShape',
        endType: 'solid',
        endColor: '#545454',
      },
    ),
    new PredicateTaskbarStyleRule('projectSummary', isRoot, {
      startColor: '#B6B6B6',
      startShape: 'lineShape',
      startType: 'solid',
      middleColor: '#B6B6B6',
      middlePattern: 'solidFill',
      middleShape: 'lineTop',
      endShape: 'lineShape',
      endType: 'solid',
      endColor: '#B6B6B6',
    }),
    new PredicateTaskbarStyleRule(
      'manualTask',
      (task) =>
        isManualLeaf(task) && task.isMilestone !== true && hasDates(task),
      {
        startColor: '#2BA3AD',
        startShape: 'lineShape',
        startType: 'solid',
        middleColor: '#74CCD4',
        middlePattern: 'solidFill',
        middleShape: 'rectangleBar',
        endShape: 'lineShape',
        endType: 'solid',
        endColor: '#2BA3AD',
      },
    ),
    new PredicateTaskbarStyleRule(
      'manualMilestone',
      (task) => isManualLeaf(task) && task.isMilestone === true,
      {
        startColor: '#2BA3AD',
        startShape: 'diamond',
        startType: 'solid',
        rightText: 'finish',
      },
    ),
    new PredicateTaskbarStyleRule(
      'durationOnly',
      (task) =>
        isManualLeaf(task) &&
        task.isMilestone !== true &&
        hasDuration(task) &&
        !hasDate(task.start) &&
        !hasDate(task.finish),
      {
        startColor: '#FFFFFF',
        startShape: 'leftFade',
        startType: 'solid',
        middleColor: '#74CCD4',
        middlePattern: 'solidFill',
        middleShape: 'rectangleBar',
        endShape: 'rightFade',
        endType: 'solid',
        endColor: '#FFFFFF',
      },
    ),
    new PredicateTaskbarStyleRule(
      'manualSummary',
      (task) => task.isSummary && !isRoot(task) && task.mode === 'Manual',
      {
        startColor: '#545454',
        startShape: 'lineShape',
        startType: 'solid',
        middleColor: '#545454',
        middlePattern: 'solidFill',
        middleShape: 'lineTop',
        endShape: 'lineShape',
        endType: 'solid',
        endColor: '#545454',
      },
    ),
    new PredicateTaskbarStyleRule(
      'startOnly',
      (task) =>
        isManualLeaf(task) &&
        task.isMilestone !== true &&
        hasOnly(task, 'start'),
      {
        startColor: '#2BA3AD',
        startShape: 'leftBracket',
        startType: 'solid',
      },
    ),
    new PredicateTaskbarStyleRule(
      'finishOnly',
      (task) =>
        isManualLeaf(task) &&
        task.isMilestone !== true &&
        hasOnly(task, 'finish'),
      {
        endShape: 'rightBracket',
        endType: 'solid',
        endColor: '#2BA3AD',
      },
    ),
    new PredicateTaskbarStyleRule(
      'durationOnlyMilestone',
      (task) =>
        isManualLeaf(task) &&
        task.isMilestone === true &&
        hasDuration(task) &&
        !hasDate(task.start) &&
        !hasDate(task.finish),
      {
        startColor: '#CED9E8',
        startShape: 'diamond',
        startType: 'solid',
        rightText: 'finishDisplayed',
      },
    ),
    new PredicateTaskbarStyleRule(
      'startOnlyMilestone',
      (task) =>
        isManualLeaf(task) &&
        task.isMilestone === true &&
        hasOnly(task, 'start'),
      {
        startColor: '#CED9E8',
        startShape: 'diamond',
        startType: 'solid',
        rightText: 'start',
      },
    ),
    new PredicateTaskbarStyleRule(
      'finishOnlyMilestone',
      (task) =>
        isManualLeaf(task) &&
        task.isMilestone === true &&
        hasOnly(task, 'finish'),
      {
        startColor: '#CED9E8',
        startShape: 'diamond',
        startType: 'solid',
        rightText: 'finish',
      },
    ),
    new PredicateTaskbarStyleRule(
      'progress',
      (task) => isAutoLeaf(task) && !task.isMilestone,
      {
        middleColor: '#3B87D4',
        middleShape: 'rectangleMiddle',
        middlePattern: 'solidFill',
      },
    ),
    new PredicateTaskbarStyleRule(
      'manualProgress',
      (task) => isManualLeaf(task) && task.isMilestone !== true,
      {
        middleColor: '#2BA3AD',
        middleShape: 'rectangleMiddle',
        middlePattern: 'solidFill',
      },
    ),
  ];
  return new Collection(rules);
}
