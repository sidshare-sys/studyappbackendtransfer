const {
  GraphQLNonNull,
  GraphQLID,
  GraphQLString,
} = require("graphql");

const { SubTopic } = require("../models");
const SubTopicType = require("../types/SubTopicType");
const SubTopicInputType = require("../types/SubTopicInputType");
const MessageType = require("../types/MessageType");

// Create SubTopic
const AddSubTopic = {
  type: SubTopicType,
  args: {
    input: { type: new GraphQLNonNull(SubTopicInputType) },
  },
  async resolve(parent, { input }) {
    try {
      const subTopic = await SubTopic.create(input);
      return subTopic;
    } catch (error) {
      console.error("Error creating sub topic:", error);
      throw new Error("Failed to create sub topic");
    }
  },
};

// Update SubTopic
const UpdateSubTopic = {
  type: SubTopicType,
  args: {
    id: { type: new GraphQLNonNull(GraphQLID) },
    input: { type: new GraphQLNonNull(SubTopicInputType) },
  },
  async resolve(parent, { id, input }) {
    try {
      await SubTopic.update(input, { where: { id } });
      return await SubTopic.findByPk(id);
    } catch (error) {
      console.error("Error updating sub topic:", error);
      throw new Error("Failed to update sub topic");
    }
  },
};

// Delete SubTopic
const DeleteSubTopic = {
  type: MessageType,
  args: {
    id: { type: new GraphQLNonNull(GraphQLID) },
  },
  async resolve(parent, { id }) {
    try {
      const subTopic = await SubTopic.findByPk(id);
      if (!subTopic) {
        return { success: false, message: "Sub topic not found" };
      }
      
      await SubTopic.destroy({ where: { id } });
      return { success: true, message: "Sub topic deleted successfully" };
    } catch (error) {
      console.error("Error deleting sub topic:", error);
      return { success: false, message: "Failed to delete sub topic" };
    }
  },
};

module.exports = {
  AddSubTopic,
  UpdateSubTopic,
  DeleteSubTopic,
};