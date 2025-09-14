const {
  GraphQLNonNull,
  GraphQLID,
  GraphQLString,
} = require("graphql");

const { MainTopic } = require("../models");
const MainTopicType = require("../types/MainTopicType");
const MainTopicInputType = require("../types/MainTopicInputType");
const MessageType = require("../types/MessageType");

// Create MainTopic
const AddMainTopic = {
  type: MainTopicType,
  args: {
    input: { type: new GraphQLNonNull(MainTopicInputType) },
  },
  async resolve(parent, { input }) {
    try {
      const mainTopic = await MainTopic.create(input);
      return mainTopic;
    } catch (error) {
      console.error("Error creating main topic:", error);
      throw new Error("Failed to create main topic");
    }
  },
};

// Update MainTopic
const UpdateMainTopic = {
  type: MainTopicType,
  args: {
    id: { type: new GraphQLNonNull(GraphQLID) },
    input: { type: new GraphQLNonNull(MainTopicInputType) },
  },
  async resolve(parent, { id, input }) {
    try {
      await MainTopic.update(input, { where: { id } });
      return await MainTopic.findByPk(id);
    } catch (error) {
      console.error("Error updating main topic:", error);
      throw new Error("Failed to update main topic");
    }
  },
};

// Delete MainTopic
const DeleteMainTopic = {
  type: MessageType,
  args: {
    id: { type: new GraphQLNonNull(GraphQLID) },
  },
  async resolve(parent, { id }) {
    try {
      const mainTopic = await MainTopic.findByPk(id);
      if (!mainTopic) {
        return { success: false, message: "Main topic not found" };
      }
      
      await MainTopic.destroy({ where: { id } });
      return { success: true, message: "Main topic deleted successfully" };
    } catch (error) {
      console.error("Error deleting main topic:", error);
      return { success: false, message: "Failed to delete main topic" };
    }
  },
};

module.exports = {
  AddMainTopic,
  UpdateMainTopic,
  DeleteMainTopic,
};