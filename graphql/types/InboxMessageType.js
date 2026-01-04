const {
  GraphQLObjectType,
  GraphQLString,
  GraphQLInt,
  GraphQLBoolean,
  GraphQLList,
  GraphQLNonNull,
} = require("graphql");
const AdminType = require("./AdminType");
const { Admin, InboxMessageRecipient } = require("../models");

const InboxMessageRecipientType = new GraphQLObjectType({
  name: "InboxMessageRecipient",
  fields: () => ({
    id: { type: GraphQLInt },
    message_id: { type: GraphQLInt },
    user_id: { type: GraphQLInt },
    is_delivered: { type: GraphQLBoolean },
    delivered_at: { 
      type: GraphQLString,
      resolve: (parent) => {
        return parent.delivered_at ? parent.delivered_at.toISOString() : null;
      }
    },
    is_read: { type: GraphQLBoolean },
    read_at: { 
      type: GraphQLString,
      resolve: (parent) => {
        return parent.read_at ? parent.read_at.toISOString() : null;
      }
    },
    is_deleted_by_admin: { type: GraphQLBoolean },
    created_at: { 
      type: GraphQLString,
      resolve: (parent) => {
        return parent.created_at ? parent.created_at.toISOString() : null;
      }
    },
    updated_at: { 
      type: GraphQLString,
      resolve: (parent) => {
        return parent.updated_at ? parent.updated_at.toISOString() : null;
      }
    },
  }),
});

const InboxMessageType = new GraphQLObjectType({
  name: "InboxMessage",
  fields: () => ({
    id: { type: GraphQLInt },
    title: { type: GraphQLString },
    content: { type: GraphQLString },
    created_by_admin_id: { type: GraphQLInt },
    target_type: { type: GraphQLString },
    target_criteria: { type: GraphQLString }, // JSON as string
    auto_expire: { type: GraphQLBoolean },
    expire_days: { type: GraphQLInt },
    expires_at: { 
      type: GraphQLString,
      resolve: (parent) => {
        return parent.expires_at ? parent.expires_at.toISOString() : null;
      }
    },
    is_deleted: { type: GraphQLBoolean },
    created_at: { 
      type: GraphQLString,
      resolve: (parent) => {
        return parent.created_at ? parent.created_at.toISOString() : null;
      }
    },
    updated_at: { 
      type: GraphQLString,
      resolve: (parent) => {
        return parent.updated_at ? parent.updated_at.toISOString() : null;
      }
    },
    
    // Relations
    createdByAdmin: {
      type: AdminType,
      resolve: (parent) => {
        return Admin.findByPk(parent.created_by_admin_id);
      },
    },
    recipients: {
      type: new GraphQLList(InboxMessageRecipientType),
      resolve: (parent) => {
        return InboxMessageRecipient.findAll({
          where: { message_id: parent.id }
        });
      },
    },
    
    // Statistics
    total_recipients: {
      type: GraphQLInt,
      resolve: async (parent) => {
        return await InboxMessageRecipient.count({
          where: { 
            message_id: parent.id,
            is_deleted_by_admin: false
          }
        });
      },
    },
    delivered_count: {
      type: GraphQLInt,
      resolve: async (parent) => {
        return await InboxMessageRecipient.count({
          where: { 
            message_id: parent.id,
            is_delivered: true,
            is_deleted_by_admin: false
          }
        });
      },
    },
    read_count: {
      type: GraphQLInt,
      resolve: async (parent) => {
        return await InboxMessageRecipient.count({
          where: { 
            message_id: parent.id,
            is_read: true,
            is_deleted_by_admin: false
          }
        });
      },
    },
  }),
});

const UserInboxMessageType = new GraphQLObjectType({
  name: "UserInboxMessage",
  fields: () => ({
    id: { type: GraphQLInt },
    title: { type: GraphQLString },
    content: { type: GraphQLString },
    created_at: { 
      type: GraphQLString,
      resolve: (parent) => {
        return parent.created_at ? parent.created_at.toISOString() : null;
      }
    },
    expires_at: { 
      type: GraphQLString,
      resolve: (parent) => {
        return parent.expires_at ? parent.expires_at.toISOString() : null;
      }
    },
    is_read: { type: GraphQLBoolean },
    read_at: { 
      type: GraphQLString,
      resolve: (parent) => {
        return parent.read_at ? parent.read_at.toISOString() : null;
      }
    },
    
    // Check if message is expired
    is_expired: {
      type: GraphQLBoolean,
      resolve: (parent) => {
        if (!parent.expires_at) return false;
        return new Date() > new Date(parent.expires_at);
      },
    },
  }),
});

module.exports = {
  InboxMessageType,
  InboxMessageRecipientType,
  UserInboxMessageType,
};