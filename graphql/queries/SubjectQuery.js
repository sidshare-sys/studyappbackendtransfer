const {
  GraphQLList,
  GraphQLID,
  GraphQLNonNull,
  GraphQLInt,  // Add this import
} = require("graphql");

const { Subject, MainTopic, SubTopic } = require("../models");
const SubjectType = require("../types/SubjectType");

// Get all subjects with optional grade filtering
const getAllSubjects = {
  type: new GraphQLList(SubjectType),
  args: {
    grade: { type: GraphQLInt }, // Optional grade parameter
  },
  async resolve(parent, { grade }) {
    try {
      // Build where clause conditionally
      const whereClause = {};
      if (grade !== undefined && grade !== null) {
        whereClause.grade = grade;
      }

      return await Subject.findAll({
        where: whereClause,
        include: [
          {
            model: MainTopic,
            as: "mainTopics",
            include: [{ model: SubTopic, as: "subTopics" }],
          },
        ],
        order: [
          ["id", "ASC"],
          [{ model: MainTopic, as: "mainTopics" }, "position", "ASC"],
          [{ model: MainTopic, as: "mainTopics" }, { model: SubTopic, as: "subTopics" }, "position", "ASC"],
        ],
      });
    } catch (error) {
      console.error("Error fetching subjects:", error);
      throw new Error("Failed to fetch subjects");
    }
  },
};

// Get a single subject by ID with its main topics and sub topics
const getSubjectById = {
  type: SubjectType,
  args: {
    id: { type: new GraphQLNonNull(GraphQLID) },
  },
  async resolve(parent, { id }) {
    try {
      return await Subject.findByPk(id, {
        include: [
          {
            model: MainTopic,
            as: "mainTopics",
            include: [{ model: SubTopic, as: "subTopics" }],
          },
        ],
        order: [
          [{ model: MainTopic, as: "mainTopics" }, "position", "ASC"],
          [{ model: MainTopic, as: "mainTopics" }, { model: SubTopic, as: "subTopics" }, "position", "ASC"],
        ],
      });
    } catch (error) {
      console.error("Error fetching subject:", error);
      throw new Error("Failed to fetch subject");
    }
  },
};

module.exports = {
  getAllSubjects,
  getSubjectById,
};