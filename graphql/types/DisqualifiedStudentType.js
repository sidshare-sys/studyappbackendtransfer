const {
  GraphQLObjectType,
  GraphQLInt,
  GraphQLString,
  GraphQLBoolean,
} = require("graphql");
const UserType = require("./UserType");

const DisqualifiedStudentType = new GraphQLObjectType({
  name: "DisqualifiedStudent",
  fields: () => ({
    id: { type: GraphQLInt },
    studentId: { type: GraphQLInt },
    examId: { type: GraphQLInt },
    reason: { type: GraphQLString },
    isDisqualified: { type: GraphQLBoolean },
    disqualifiedAt: { type: GraphQLString },
    createdAt: { type: GraphQLString },
    updatedAt: { type: GraphQLString },
    student: { type: UserType }, // Association to User
  }),
});

module.exports = DisqualifiedStudentType;