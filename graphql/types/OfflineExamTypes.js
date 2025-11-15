const {
  GraphQLObjectType,
  GraphQLString,
  GraphQLInt,
  GraphQLFloat,
  GraphQLBoolean,
  GraphQLList,
  GraphQLInputObjectType,
} = require('graphql');

// Student with exam info for listing
const OfflineStudentType = new GraphQLObjectType({
  name: 'OfflineStudent',
  fields: () => ({
    id: { type: GraphQLInt },
    fullname: { type: GraphQLString },
    email: { type: GraphQLString },
    mobile: { type: GraphQLString },
    class: { type: GraphQLString },
    country: { type: GraphQLString },
    isOnlineExam: { type: GraphQLBoolean },
    isPaid: { type: GraphQLBoolean },
    isVerified: { type: GraphQLBoolean },
  }),
});

// Student exam summary for a specific student
const StudentExamSummaryForOfflineType = new GraphQLObjectType({
  name: 'StudentExamSummaryForOffline',
  fields: () => ({
    studentExamId: { type: GraphQLInt },
    examId: { type: GraphQLInt },
    examTitle: { type: GraphQLString },
    examCategory: { type: GraphQLString },
    status: { type: GraphQLString },
    score: { type: GraphQLFloat },
    totalMarks: { type: GraphQLInt },
    totalQuestions: { type: GraphQLInt },
    startedAt: { type: GraphQLString },
    submittedAt: { type: GraphQLString },
    gradedByAdminId: { type: GraphQLInt },
    canBeGraded: { type: GraphQLBoolean },
  }),
});

// Response for student list
const OfflineStudentListResponseType = new GraphQLObjectType({
  name: 'OfflineStudentListResponse',
  fields: () => ({
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    students: { type: new GraphQLList(OfflineStudentType) },
    total: { type: GraphQLInt },
  }),
});

// Response for student exams
const StudentExamsForOfflineResponseType = new GraphQLObjectType({
  name: 'StudentExamsForOfflineResponse',
  fields: () => ({
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    studentId: { type: GraphQLInt },
    studentName: { type: GraphQLString },
    exams: { type: new GraphQLList(StudentExamSummaryForOfflineType) },
  }),
});

// Input for admin offline exam submission
const AdminOfflineExamAnswerInputType = new GraphQLInputObjectType({
  name: 'AdminOfflineExamAnswerInput',
  fields: () => ({
    questionId: { type: GraphQLInt },
    questionNumber: { type: GraphQLInt },
    selectedAnswer: { type: GraphQLString },
  }),
});

const AdminOfflineExamSubmissionInputType = new GraphQLInputObjectType({
  name: 'AdminOfflineExamSubmissionInput',
  fields: () => ({
    studentId: { type: GraphQLInt },
    examId: { type: GraphQLInt },
    answers: { type: new GraphQLList(AdminOfflineExamAnswerInputType) },
  }),
});

// Response for admin offline exam submission
const AdminOfflineExamSubmissionResponseType = new GraphQLObjectType({
  name: 'AdminOfflineExamSubmissionResponse',
  fields: () => ({
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    studentExamId: { type: GraphQLInt },
    totalScore: { type: GraphQLFloat },
    correctAnswers: { type: GraphQLInt },
    totalQuestions: { type: GraphQLInt },
    percentage: { type: GraphQLFloat },
  }),
});

module.exports = {
  OfflineStudentType,
  StudentExamSummaryForOfflineType,
  OfflineStudentListResponseType,
  StudentExamsForOfflineResponseType,
  AdminOfflineExamAnswerInputType,
  AdminOfflineExamSubmissionInputType,
  AdminOfflineExamSubmissionResponseType,
};
