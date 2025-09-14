const {
  GraphQLNonNull,
  GraphQLID,
  GraphQLString,
} = require("graphql");

const { Subject, MainTopic, SubTopic } = require("../models");
const SubjectType = require("../types/SubjectType");
const SubjectInputType = require("../types/SubjectInputType");
const MessageType = require("../types/MessageType");

// Create Subject
const AddSubject = {
  type: SubjectType,
  args: {
    input: { type: new GraphQLNonNull(SubjectInputType) },
  },
  async resolve(parent, { input }) {
    try {
      const subject = await Subject.create(input);
      return subject;
    } catch (error) {
      console.error("Error creating subject:", error);
      throw new Error("Failed to create subject");
    }
  },
};

// Update Subject
const UpdateSubject = {
  type: SubjectType,
  args: {
    id: { type: new GraphQLNonNull(GraphQLID) },
    input: { type: new GraphQLNonNull(SubjectInputType) },
  },
  async resolve(parent, { id, input }) {
    try {
      await Subject.update(input, { where: { id } });
      return await Subject.findByPk(id);
    } catch (error) {
      console.error("Error updating subject:", error);
      throw new Error("Failed to update subject");
    }
  },
};

// Delete Subject
const DeleteSubject = {
  type: MessageType,
  args: {
    id: { type: new GraphQLNonNull(GraphQLID) },
  },
  async resolve(parent, { id }) {
    try {
      const subject = await Subject.findByPk(id);
      if (!subject) {
        return { success: false, message: "Subject not found" };
      }
      
      await Subject.destroy({ where: { id } });
      return { success: true, message: "Subject deleted successfully" };
    } catch (error) {
      console.error("Error deleting subject:", error);
      return { success: false, message: "Failed to delete subject" };
    }
  },
};

module.exports = {
  AddSubject,
  UpdateSubject,
  DeleteSubject,
};