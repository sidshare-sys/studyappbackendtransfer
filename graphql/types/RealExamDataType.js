const { GraphQLObjectType, GraphQLString, GraphQLInt, GraphQLFloat, GraphQLBoolean } = require("graphql");

const RealExamDataType = new GraphQLObjectType({
  name: "RealExamData",
  fields: () => ({
    name: { type: GraphQLString },
    type: { type: GraphQLString },
    duration:{type: GraphQLInt},
    date: { type: GraphQLString },
    time: { type: GraphQLString },
    status: { type: GraphQLString },
    marks: { type: GraphQLFloat },
    examTotalMarks:{type: GraphQLFloat},
    totalQuestions: { type: GraphQLInt },
    correctAnswers: { type: GraphQLInt },
    incorrectAnswers: { type: GraphQLInt },
    percentage: { type: GraphQLFloat },
    result: { type: GraphQLString },
    disqualificationReason: { type: GraphQLString },
    examid:{type:GraphQLInt},
    isOnlineExam: { type: GraphQLBoolean },
    showStartButton: { type: GraphQLBoolean },
    startButtonReason: { type: GraphQLString },
    showAnswerkey: { type: GraphQLBoolean }
  }),
});

module.exports = RealExamDataType;