const { GraphQLObjectType, GraphQLString, GraphQLList, GraphQLInt, GraphQLNonNull } = require("graphql");

const { Admin } = require("../models");
const { comparePassword, generateAdminToken, hashPassword } = require("../../utils/auth");
const AdminType = require("../types/AdminType");
const MessageType = require("../types/MessageType");

// Static privileges list - to be used in frontend
const ADMIN_PRIVILEGES = [
  'manage_users',
  'manage_exams', 
  'manage_questions',
  'manage_subjects',
  'manage_countries',
  'manage_packages',
  'view_analytics',
  'manage_payments',
  'manage_referrals',
];

const LoginResponseType = new GraphQLObjectType({
  name: "LoginResponseAdmin",
  fields: {
    token: { type: GraphQLString },
    username: { type: GraphQLString },
    role: { type: GraphQLString },
    privileges: { type: new GraphQLList(GraphQLString) },
  },
});

const AdminLogin = {
  type: LoginResponseType,  
  args: {
    username: { type: GraphQLString },
    password: { type: GraphQLString },
  },
  async resolve(_, { username, password }) {
    const admin = await Admin.findOne({ where: { username } });
    if (!admin) throw new Error("Admin not found");

    const isValid = await comparePassword(password, admin.password);
    if (!isValid) throw new Error("Invalid credentials");

    // Update last login timestamp
    admin.lastLoginAt = new Date();
    await admin.save();

    const token = generateAdminToken(admin);

    return {
      token,
      username: admin.username,
      role: admin.role || "admin",
      privileges: admin.privileges || [],
    };
  },
};

const CreateAdmin = {
  type: AdminType,
  args: {
    username: { type: new GraphQLNonNull(GraphQLString) },
    password: { type: new GraphQLNonNull(GraphQLString) },
    role: { type: GraphQLString }, // Optional, defaults to 'admin'
    privileges: { type: new GraphQLList(GraphQLString) }, // Optional, defaults to basic privileges
  },
  async resolve(_, { username, password, role = 'admin', privileges = [] }, { user }) {
    // Check if the current user is a superadmin
    if (!user || user.role !== 'superadmin') {
      throw new Error("Only superadmin can create new admins");
    }

    // Validate role
    const validRoles = ['admin', 'superadmin'];
    if (!validRoles.includes(role)) {
      throw new Error("Invalid role. Must be 'admin' or 'superadmin'");
    }

    // Validate privileges against static list
    const invalidPrivileges = privileges.filter(priv => !ADMIN_PRIVILEGES.includes(priv));
    if (invalidPrivileges.length > 0) {
      throw new Error(`Invalid privileges: ${invalidPrivileges.join(', ')}`);
    }

    // Check if username already exists
    const existingAdmin = await Admin.findOne({ where: { username } });
    if (existingAdmin) {
      throw new Error("Username already exists");
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Set default privileges for regular admin
    const defaultPrivileges = role === 'superadmin' ? ADMIN_PRIVILEGES : ['manage_users', 'view_analytics'];
    const finalPrivileges = privileges.length > 0 ? privileges : defaultPrivileges;

    // Create new admin
    const newAdmin = await Admin.create({
      username,
      password: hashedPassword,
      role,
      privileges: finalPrivileges,
    });

    return newAdmin;
  },
};

const UpdateAdmin = {
  type: AdminType,
  args: {
    adminId: { type: new GraphQLNonNull(GraphQLInt) },
    username: { type: GraphQLString }, // Optional
    password: { type: GraphQLString }, // Optional
    role: { type: GraphQLString }, // Optional
    privileges: { type: new GraphQLList(GraphQLString) }, // Optional
  },
  async resolve(_, { adminId, username, password, role, privileges }, { user }) {
    // Check if the current user is a superadmin
    if (!user || user.role !== 'superadmin') {
      throw new Error("Only superadmin can update admin details");
    }

    const admin = await Admin.findByPk(adminId);
    if (!admin) {
      throw new Error("Admin not found");
    }

    // Don't allow editing superadmin details (except by themselves)
    if (admin.role === 'superadmin' && admin.id !== user.id) {
      throw new Error("Cannot edit another superadmin's details");
    }

    // Update username if provided
    if (username && username !== admin.username) {
      const existingAdmin = await Admin.findOne({ where: { username } });
      if (existingAdmin) {
        throw new Error("Username already exists");
      }
      admin.username = username;
    }

    // Update password if provided
    if (password) {
      admin.password = await hashPassword(password);
    }

    // Update role if provided
    if (role) {
      const validRoles = ['admin', 'superadmin'];
      if (!validRoles.includes(role)) {
        throw new Error("Invalid role. Must be 'admin' or 'superadmin'");
      }
      admin.role = role;
    }

    // Update privileges if provided
    if (privileges) {
      const invalidPrivileges = privileges.filter(priv => !ADMIN_PRIVILEGES.includes(priv));
      if (invalidPrivileges.length > 0) {
        throw new Error(`Invalid privileges: ${invalidPrivileges.join(', ')}`);
      }
      admin.privileges = privileges;
    }

    await admin.save();
    return admin;
  },
};

const DeleteAdmin = {
  type: MessageType,
  args: {
    adminId: { type: new GraphQLNonNull(GraphQLInt) },
  },
  async resolve(_, { adminId }, { user }) {
    // Check if the current user is a superadmin
    if (!user || user.role !== 'superadmin') {
      throw new Error("Only superadmin can delete admins");
    }

    const admin = await Admin.findByPk(adminId);
    if (!admin) {
      throw new Error("Admin not found");
    }

    // Don't allow deleting superadmin accounts
    if (admin.role === 'superadmin') {
      throw new Error("Cannot delete superadmin accounts");
    }

    // Don't allow deleting yourself
    if (admin.id === user.id) {
      throw new Error("Cannot delete your own account");
    }

    await admin.destroy();
    
    return {
      success: true,
      message: `Admin '${admin.username}' has been deleted successfully`
    };
  },
};

module.exports = { 
  AdminLogin, 
  CreateAdmin,
  UpdateAdmin,
  DeleteAdmin,
  ADMIN_PRIVILEGES // Export for frontend use
};
