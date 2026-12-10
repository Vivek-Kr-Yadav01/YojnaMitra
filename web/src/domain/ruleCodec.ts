import type { RuleNode, RuleOperator, RuleValue } from './types';

export function ruleToJson(node: RuleNode): string {
  return JSON.stringify(encodeNode(node));
}

function encodeNode(node: RuleNode): unknown {
  if (node.kind === 'all') {
    return { all: node.rules.map(encodeNode) };
  }
  if (node.kind === 'any') {
    return { any: node.rules.map(encodeNode) };
  }
  let serializedValue: unknown;
  switch (node.value.kind) {
    case 'text':
    case 'number':
    case 'bool':
      serializedValue = node.value.value;
      break;
    case 'textList':
      serializedValue = node.value.values;
      break;
    case 'range':
      serializedValue = [node.value.min, node.value.max];
      break;
  }
  const obj: Record<string, unknown> = {
    field: node.field,
    op: node.op,
    value: serializedValue
  };
  if (node.labelEn?.trim()) obj.labelEn = node.labelEn;
  if (node.labelHi?.trim()) obj.labelHi = node.labelHi;
  return obj;
}

const VALID_OPS = new Set<RuleOperator>([
  'equals',
  'in',
  'not_in',
  'min',
  'max',
  'between',
  'exists'
]);

export function ruleFromJson(raw: string): RuleNode {
  const parsed = JSON.parse(raw) as Record<string, unknown>;
  return decodeNode(parsed);
}

function decodeNode(obj: Record<string, unknown>): RuleNode {
  if (Array.isArray(obj.all)) {
    return {
      kind: 'all',
      rules: obj.all.map((item) => decodeNode(item as Record<string, unknown>))
    };
  }
  if (Array.isArray(obj.any)) {
    return {
      kind: 'any',
      rules: obj.any.map((item) => decodeNode(item as Record<string, unknown>))
    };
  }
  const field = String(obj.field ?? '');
  const opRaw = String(obj.op ?? '').toLowerCase() as RuleOperator;
  if (!VALID_OPS.has(opRaw)) {
    throw new Error(`Unknown rule operator: ${String(obj.op)}`);
  }
  const rawVal = obj.value;
  let parsedValue: RuleValue;
  switch (opRaw) {
    case 'in':
    case 'not_in':
      if (!Array.isArray(rawVal)) throw new Error(`${opRaw} requires string array`);
      parsedValue = { kind: 'textList', values: rawVal.map(String) };
      break;
    case 'between':
      if (!Array.isArray(rawVal) || rawVal.length !== 2) {
        throw new Error('between requires [min, max]');
      }
      parsedValue = { kind: 'range', min: Number(rawVal[0]), max: Number(rawVal[1]) };
      break;
    case 'min':
    case 'max':
      parsedValue = { kind: 'number', value: Number(rawVal) };
      break;
    case 'exists':
      parsedValue = { kind: 'bool', value: Boolean(rawVal) };
      break;
    case 'equals':
      if (typeof rawVal === 'boolean') parsedValue = { kind: 'bool', value: rawVal };
      else if (typeof rawVal === 'number') parsedValue = { kind: 'number', value: rawVal };
      else parsedValue = { kind: 'text', value: String(rawVal) };
      break;
  }
  return {
    kind: 'condition',
    field,
    op: opRaw,
    value: parsedValue,
    labelEn: typeof obj.labelEn === 'string' ? obj.labelEn : '',
    labelHi: typeof obj.labelHi === 'string' ? obj.labelHi : ''
  };
}
