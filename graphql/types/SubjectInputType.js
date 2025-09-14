const {
  GraphQLInputObjectType,
  GraphQLString,
  GraphQLNonNull,
} = require("graphql");

const SubjectInputType = new GraphQLInputObjectType({
  name: "SubjectInput",
  fields: {
    title: { type: new GraphQLNonNull(GraphQLString) },
    description: { type: GraphQLString },
  },
});

module.exports = SubjectInputType;