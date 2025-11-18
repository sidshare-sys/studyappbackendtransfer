const { GraphQLInt, GraphQLString } = require("graphql");
const { Op } = require('sequelize');
const CaseStudyParagraphResponseType = require("../types/CaseStudyParagraphResponseType");
const { CaseStudyParagraph, Exam } = require("../models");

const createCaseStudyParagraph = {
  type: CaseStudyParagraphResponseType,
  args: {
    examId: { type: GraphQLInt },
    paragraphNumber: { type: GraphQLInt },
    title: { type: GraphQLString },
    content: { type: GraphQLString },
    rangeStart: { type: GraphQLInt },
    rangeEnd: { type: GraphQLInt },
  },
  resolve: async (_, args) => {
    try {
      const exam = await Exam.findByPk(args.examId);
      if (!exam) throw new Error("Exam not found");

      if (args.rangeStart > args.rangeEnd) {
        throw new Error("rangeStart must be less than or equal to rangeEnd");
      }

      // Prevent overlapping ranges for the same exam
      const overlap = await CaseStudyParagraph.findOne({
        where: {
          examId: args.examId,
          // overlap if existing.start <= new.end AND existing.end >= new.start
          rangeStart: { [Op.lte]: args.rangeEnd },
          rangeEnd: { [Op.gte]: args.rangeStart },
        },
      });
      if (overlap) {
        throw new Error(
          `Range overlaps with existing paragraph #${overlap.paragraphNumber} (${overlap.rangeStart}-${overlap.rangeEnd})`
        );
      }

      const paragraph = await CaseStudyParagraph.create(args);
      return { success: "true", message: "Paragraph created", paragraph };
    } catch (error) {
      throw new Error(error.message);
    }
  },
};

const updateCaseStudyParagraph = {
  type: CaseStudyParagraphResponseType,
  args: {
    id: { type: GraphQLInt },
    paragraphNumber: { type: GraphQLInt },
    title: { type: GraphQLString },
    content: { type: GraphQLString },
    rangeStart: { type: GraphQLInt },
    rangeEnd: { type: GraphQLInt },
  },
  resolve: async (_, { id, ...updates }) => {
    try {
      const existing = await CaseStudyParagraph.findByPk(id);
      if (!existing) throw new Error("Paragraph not found");

      if (
        updates.rangeStart !== undefined &&
        updates.rangeEnd !== undefined &&
        updates.rangeStart > updates.rangeEnd
      ) {
        throw new Error("rangeStart must be less than or equal to rangeEnd");
      }

      // Determine the effective range after update
      const nextStart = updates.rangeStart !== undefined ? updates.rangeStart : existing.rangeStart;
      const nextEnd = updates.rangeEnd !== undefined ? updates.rangeEnd : existing.rangeEnd;

      // Prevent overlapping ranges for the same exam, excluding current paragraph
      const overlap = await CaseStudyParagraph.findOne({
        where: {
          examId: existing.examId,
          id: { [Op.ne]: id },
          rangeStart: { [Op.lte]: nextEnd },
          rangeEnd: { [Op.gte]: nextStart },
        },
      });
      if (overlap) {
        throw new Error(
          `Updated range overlaps with paragraph #${overlap.paragraphNumber} (${overlap.rangeStart}-${overlap.rangeEnd})`
        );
      }

      await CaseStudyParagraph.update(updates, { where: { id } });
      const paragraph = await CaseStudyParagraph.findByPk(id);
      return { success: "true", message: "Paragraph updated", paragraph };
    } catch (error) {
      throw new Error(error.message);
    }
  },
};

const deleteCaseStudyParagraph = {
  type: CaseStudyParagraphResponseType,
  args: { id: { type: GraphQLInt } },
  resolve: async (_, { id }) => {
    await CaseStudyParagraph.destroy({ where: { id } });
    return { success: "true", message: "Paragraph deleted", paragraph: null };
  },
};

module.exports = {
  createCaseStudyParagraph,
  updateCaseStudyParagraph,
  deleteCaseStudyParagraph,
};