const {
  GraphQLInputObjectType,
  GraphQLString,
  GraphQLNonNull,
  GraphQLInt,
} = require("graphql");

const SubjectInputType = new GraphQLInputObjectType({
  name: "SubjectInput",
  fields: {
    title: { type: new GraphQLNonNull(GraphQLString) },
    description: { type: GraphQLString },
        grade: { type: new GraphQLNonNull(GraphQLInt) }, 
  },
});

module.exports = SubjectInputType;