const { GraphQLObjectType, GraphQLInt, GraphQLString } = require("graphql");

const CaseStudyParagraphType = new GraphQLObjectType({
  name: "CaseStudyParagraph",
  fields: () => ({
    id: { type: GraphQLInt },
    examId: { type: GraphQLInt },
    paragraphNumber: { type: GraphQLInt },
    title: { type: GraphQLString },
    content: { type: GraphQLString },
    rangeStart: { type: GraphQLInt },
    rangeEnd: { type: GraphQLInt },
  }),
});

module.exports = CaseStudyParagraphType;