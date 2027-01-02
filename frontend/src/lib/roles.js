const dashboards = {
  admin: '/admin/dashboard',
  team_member: '/team/dashboard',
  client: '/client/dashboard',
};

export const roleNames = { admin: 'Admin', team_member: 'Team member', client: 'Client' };

export const dashboardPath = (user) => dashboards[user?.role] || '/';
