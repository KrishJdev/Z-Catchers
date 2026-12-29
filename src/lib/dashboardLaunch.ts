export type DashboardAction = 'in-bed' | 'wake-up' | 'schedule';

export function takeDashboardLaunch(href: string, replace: (cleaned: string) => void): DashboardAction | null {
  const url = new URL(href);
  const actions = url.searchParams.getAll('action');
  if (!actions.length || (actions.length === 1 && actions[0] === 'open-journal')) return null;

  url.searchParams.delete('action');
  try {
    replace(url.pathname + url.search + url.hash);
  } catch {
    // An action that could replay on refresh is unsafe to run.
    return null;
  }
  const [action] = actions;
  return actions.length === 1 && (action === 'in-bed' || action === 'wake-up' || action === 'schedule') ? action : null;
}
