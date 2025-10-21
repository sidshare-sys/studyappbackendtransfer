// Static Admin Privileges - Use this in frontend for privilege management
const ADMIN_PRIVILEGES = [
  'manage_users',      // User management (view, edit, delete users)
  'manage_exams',      // Exam management (create, edit, delete exams)
  'manage_questions',  // Question management (create, edit, delete questions)
  'manage_subjects',   // Subject management (create, edit, delete subjects)
  'manage_countries',  // Country management (create, edit, delete countries)
  'manage_packages',   // Package management (create, edit, delete packages)
  'view_analytics',    // View analytics and reports
  'manage_payments'    // Payment management and tracking
];

// Privilege descriptions for frontend UI
const PRIVILEGE_DESCRIPTIONS = {
  'manage_users': 'Manage user accounts and profiles',
  'manage_exams': 'Create and manage exams',
  'manage_questions': 'Create and manage exam questions',
  'manage_subjects': 'Manage subjects and topics',
  'manage_countries': 'Manage country settings',
  'manage_packages': 'Manage exam packages',
  'view_analytics': 'View reports and analytics',
  'manage_payments': 'Manage payments and transactions'
};

// Default privileges for different roles
const DEFAULT_PRIVILEGES = {
  admin: ['manage_users', 'view_analytics'],
  superadmin: ADMIN_PRIVILEGES
};

module.exports = {
  ADMIN_PRIVILEGES,
  PRIVILEGE_DESCRIPTIONS,
  DEFAULT_PRIVILEGES
};