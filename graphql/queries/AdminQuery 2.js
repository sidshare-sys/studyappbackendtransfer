const { GraphQLList, GraphQLInt } = require("graphql");
const { Admin } = require("../models");
const AdminType = require("../types/AdminType");

const getAllAdmins = {
  type: new GraphQLList(AdminType),
  async resolve(_, args, { user }) {
    // Check if the current user is a superadmin
    if (!user || user.role !== 'superadmin') {
      throw new Error("Only superadmin can view all admins");
    }

    const admins = await Admin.findAll({
      attributes: ['id', 'username', 'role', 'privileges', 'createdAt', 'updatedAt']
    });

    return admins;
  },
};

const getAdminById = {
  type: AdminType,
  args: {
    id: { type: GraphQLInt },
  },
  async resolve(_, { id }, { user }) {
    // Check if the current user is a superadmin
    if (!user || user.role !== 'superadmin') {
      throw new Error("Only superadmin can view admin details");
    }

    const admin = await Admin.findByPk(id, {
      attributes: ['id', 'username', 'role', 'privileges', 'createdAt', 'updatedAt']
    });

    if (!admin) {
      throw new Error("Admin not found");
    }

    return admin;
  },
};

module.exports = {
  getAllAdmins,
  getAdminById,
};