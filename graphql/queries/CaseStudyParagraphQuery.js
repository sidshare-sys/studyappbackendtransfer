const { GraphQLList, GraphQLInt } = require("graphql");
const CaseStudyParagraphType = require("../types/CaseStudyParagraphType");
const { CaseStudyParagraph } = require("../models");

const getCaseStudyParagraphs = {
  type: new GraphQLList(CaseStudyParagraphType),
  args: {
    examId: { type: GraphQLInt },
  },
  resolve: async (_, { examId }) => {
    const where = {};
    if (examId) where.examId = examId;
    return await CaseStudyParagraph.findAll({
      where,
      order: [["paragraphNumber", "ASC"]],
    });
  },
};

module.exports = { getCaseStudyParagraphs };