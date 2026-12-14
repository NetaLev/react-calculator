export type CalculateResult =
  { kind: 'ok'; display: string } | { kind: 'incomplete' } | { kind: 'error' }
