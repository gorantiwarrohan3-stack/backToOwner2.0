/**
 * Repro for "Change time -> Confirm never returns to T2-6".
 *
 * Root cause: Confirm chose `router.back()` or `router.replace()` from `match.status` as it was
 * when the screen rendered. T2-5 opened from the chat after a pickup already existed (status
 * `pickup_set`, no T2-6 in the stack) called `back()` and landed on the chat. The fix is
 * `router.dismissTo(T2-6)` in every case.
 *
 * This drives the real stack router with the same actions the screens dispatch:
 * push -> PUSH, replace -> REPLACE, dismissTo -> POP_TO, back -> GO_BACK.
 */
// Relative path: the package `exports` map does not expose this module.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { StackRouter } = require('../../../node_modules/expo-router/build/react-navigation/routers');

const routeNames = ['chat/[id]', 'pickup-spot', 'pickup-set'];
const routeParamList = { 'chat/[id]': {}, 'pickup-spot': {}, 'pickup-set': {} };
const routeGetIdList = {};

const router = StackRouter({});
type State = { routes: { name: string }[]; index: number };

// The initial route is the first name: the chat, the screen below the pickup flow.
function start(): State {
  return {
    stale: false,
    type: 'stack',
    key: 'stack-1',
    index: 0,
    routeNames,
    routes: [{ key: 'chat-1', name: 'chat/[id]', params: { id: 'm1' } }],
  } as unknown as State;
}

function dispatch(state: State, action: Record<string, unknown>): State {
  const result = router.getStateForAction(state, action as never, {
    routeNames,
    routeParamList,
    routeGetIdList,
  });
  // This router version returns `{ state, affectedRouteKey }`; older ones return the state.
  const next = result && typeof result === 'object' && 'state' in result ? result.state : result;
  if (!next || typeof next !== 'object' || !('routes' in next)) {
    throw new Error(`Action not handled: ${JSON.stringify(action)}`);
  }
  return next as State;
}

const push = (s: State, name: string) =>
  dispatch(s, { type: 'PUSH', payload: { name, params: { id: 'm1' } } });
const replace = (s: State, name: string) =>
  dispatch(s, { type: 'REPLACE', payload: { name, params: { id: 'm1' } } });
const dismissTo = (s: State, name: string) =>
  dispatch(s, { type: 'POP_TO', payload: { name, params: { id: 'm1' } } });
const back = (s: State) => dispatch(s, { type: 'GO_BACK' });
const names = (s: State) => s.routes.map((r) => r.name);

describe('pickup navigation stack', () => {
  it('first confirm, change time, confirm again, change time and back', () => {
    // Stack starts as [chat]. "Set pickup spot & time" pushes T2-5.
    let s = push(start(), 'pickup-spot');
    expect(names(s)).toEqual(['chat/[id]', 'pickup-spot']);

    // First confirm: T2-6 replaces T2-5.
    s = dismissTo(s, 'pickup-set');
    expect(names(s)).toEqual(['chat/[id]', 'pickup-set']);

    // Change time pushes T2-5, confirm returns to the same T2-6. No duplicates.
    s = push(s, 'pickup-spot');
    expect(names(s)).toEqual(['chat/[id]', 'pickup-set', 'pickup-spot']);
    s = dismissTo(s, 'pickup-set');
    expect(names(s)).toEqual(['chat/[id]', 'pickup-set']);

    // Change time again, then back (no confirm): still on T2-6.
    s = push(s, 'pickup-spot');
    s = back(s);
    expect(names(s)).toEqual(['chat/[id]', 'pickup-set']);
    expect(names(s)[s.index]).toBe('pickup-set');
  });

  it('T2-5 opened from the chat when a pickup already exists still ends on T2-6', () => {
    // The old bug: status was pickup_set, so Confirm called back() and landed on the chat.
    let s = push(start(), 'pickup-spot');
    // The old Confirm called back() here and landed on the chat.
    expect(names(back(s))).toEqual(['chat/[id]']);
    s = dismissTo(s, 'pickup-set');
    expect(names(s)).toEqual(['chat/[id]', 'pickup-set']);
    expect(names(s)[s.index]).toBe('pickup-set');
  });

  it('replace-based Change time would have duplicated or lost T2-6 (documents the pitfall)', () => {
    let s = push(start(), 'pickup-spot');
    s = replace(s, 'pickup-set');
    s = replace(s, 'pickup-spot'); // Change time via replace: T2-6 is gone.
    s = back(s);
    expect(names(s)).toEqual(['chat/[id]']);
  });
});
