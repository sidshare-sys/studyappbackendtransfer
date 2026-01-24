const {
  GraphQLObjectType,
  GraphQLInt,
  GraphQLString,
  GraphQLFloat,
  GraphQLBoolean,
} = require('graphql');

// Aggregated view for admin: student info + exam details + status
const StudentExamSummaryType = new GraphQLObjectType({
  name: 'StudentExamSummary',
  fields: () => ({
    // Student info
    studentId: { type: GraphQLInt },
    studentName: { type: GraphQLString },
    studentEmail: { type: GraphQLString },
    studentMobile: { type: GraphQLString },
    studentCountry: { type: GraphQLString },
    studentClass: { type: GraphQLString },
    studentZoneId: { type: GraphQLInt },
    studentZoneName: { type: GraphQLString },
    studentSchoolId: { type: GraphQLInt },
    studentSchoolName: { type: GraphQLString },

    // Exam info
    examId: { type: GraphQLInt },
    examTitle: { type: GraphQLString },
    examCategory: { type: GraphQLString },

    // Exam status
    status: { type: GraphQLString },
    startedAt: { type: GraphQLString },
    submittedAt: { type: GraphQLString },
    isStarted: { type: GraphQLBoolean, resolve: (p) => !!p.startedAt },
    isSubmitted: { type: GraphQLBoolean, resolve: (p) => !!p.submittedAt },

    // Score
    score: { type: GraphQLFloat },
    totalMarks: { type: GraphQLInt },
    percentage: { type: GraphQLFloat },
    isPassed: { type: GraphQLBoolean },
  }),
});

module.exports = StudentExamSummaryType;