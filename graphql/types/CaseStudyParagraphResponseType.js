const { GraphQLObjectType, GraphQLString } = require("graphql");
const CaseStudyParagraphType = require("./CaseStudyParagraphType");

const CaseStudyParagraphResponseType = new GraphQLObjectType({
  name: "CaseStudyParagraphResponse",
  fields: {
    success: { type: GraphQLString },
    message: { type: GraphQLString },
    paragraph: { type: CaseStudyParagraphType },
  },
});

module.exports = CaseStudyParagraphResponseType;