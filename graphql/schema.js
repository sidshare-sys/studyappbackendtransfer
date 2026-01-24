const {
  GraphQLSchema,
  GraphQLObjectType,
  GraphQLList,
  GraphQLString,
} = require("graphql");
const {
  Register,
  Login,
  VerifyOtp,
  ForgotPassword,
  ResetPassword,
  AddUser ,
  UpdateUser ,
  ResendVerificationOtp
} = require("./mutations/AuthMutation");
const { getAllUsers } = require("./queries/GetAllUsers");
const { CreateOrder, VerifyPayment } = require("./mutations/OrderMutation");
const { AdminLogin, CreateAdmin, UpdateAdmin, DeleteAdmin } = require('./mutations/AdminMutation');
const {
  AddCountry,
  DeleteCountry,
  UpdateCountry,
  BulkUpdateCountries,
} = require("./mutations/CountryMutation");
const { getAllCountries } = require("./queries/getAllCountries");
const {
  getAllExamPackages,
  getExamPackageById,
  getExamPackageCountries,
  getUserPackageByClassAndCountry,
  getExamPackagesAdmin,
  getExamPackageCountriesAdmin,
} = require("./queries/ExamPackageQuery");
const {
  AddExamPackage,
  UpdateExamPackage,
  DeleteExamPackage,
  UpsertExamPackageCountry,
  BulkUpsertExamPackageCountries,
  DeleteExamPackageCountry,
} = require("./mutations/ExamPackageMutation");

// Import new subject mutations and queries
const {
  AddSubject,
  UpdateSubject,
  DeleteSubject,
} = require("./mutations/SubjectMutation");
const {
  AddMainTopic,
  UpdateMainTopic,
  DeleteMainTopic,
} = require("./mutations/MainTopicMutation");
const {
  AddSubTopic,
  UpdateSubTopic,
  DeleteSubTopic,
} = require("./mutations/SubTopicMutation");
const {
  getAllSubjects,
  getSubjectById,
} = require("./queries/SubjectQuery");
const{getAllExams,
  getExamById,
  getExamsByPackageAndClass,
  getExamQuestions,
  getQuestionByNumber}=require("./queries/Exam");
const CountryType = require("./types/CountryType");
const Country = require("./models/Country");
const { verify } = require("jsonwebtoken");
const {createExam,updateExam, deleteExam}=require("./mutations/ExamMutatuion");
const {createQuestion,updateQuestion, deleteQuestion}=require("./mutations/QuestionMutation");
const EmailTrackingQuery = require("./queries/EmailTrackingQuery");
const { getAllAdmins, getAdminById } = require("./queries/AdminQuery");
const { getUserDesignMock } = require("./queries/DesignMockQuery");
const { getUserExamData } = require("./queries/RealExamDataQuery");
const { serverTime } = require("./queries/ServerTimeQuery");
const { serverTimeWithZone } = require("./queries/ServerTimeWithZoneQuery");
const { getTimezones } = require("./queries/TimezoneQuery");
const { getCaseStudyParagraphs } = require('./queries/CaseStudyParagraphQuery');
const { AddZone, UpdateZone, DeleteZone } = require('./mutations/ZoneMutation');
const { getZonesByCountry } = require('./queries/ZoneQuery');
const { AddSchool, UpdateSchool, DeleteSchool } = require('./mutations/SchoolMutation');
const { getSchoolsByZone, getSchoolsByZoneAdmin } = require('./queries/SchoolQuery');
const { getCountryClassLevels, getClassDropdownByCountry, getClassTitleByStudentId } = require('./queries/ClassLevelQuery');
const { BulkUpsertCountryClassLevels } = require('./mutations/ClassLevelMutation');
const { createCaseStudyParagraph, updateCaseStudyParagraph, deleteCaseStudyParagraph } = require('./mutations/CaseStudyParagraphMutation');
const { GetFeeReceiptByStudent } = require('./queries/FeeReceiptQuery');

// Import chat mutations and queries
const {
  startNewConversation,
  sendMessage,
  closeConversation,
  reopenConversation,
  claimConversation,
  markMessagesAsRead,
  createPresetQuestion,
  updatePresetQuestion,
  deletePresetQuestion,
} = require("./mutations/ChatMutation");
const { getConversationCleanupStats } = require("./queries/ConversationCleanupQuery");
const { triggerConversationCleanup } = require("./mutations/ConversationCleanupMutation");
const ChatQuery = require("./queries/ChatQuery");
const{
 GetAllReferrals,
  GetReferralById,
  GetReferralByCode,
  GetReferralsByUserId
}=require('./queries/ReferralQueries');
const { CreateReferral,
  UpdateReferral,
  DeleteReferral,} =require('./mutations/ReferralMutations');
  const{GetStudentsByReferrerUserId}=require('./queries/GetStudentsByReferrerUserId');
const { submitExam } = require('./mutations/ExamSubmissionMutation');
const { startExam } = require('./mutations/StartExamMutation');
const { checkRunningExam } = require('./queries/CheckRunningExamQuery');
// Admin exam flows
const { startAdminExam } = require('./mutations/StartAdminExamMutation');
const { submitAdminExam } = require('./mutations/SubmitAdminExamMutation');
const { checkRunningAdminExam } = require('./queries/CheckRunningAdminExamQuery');
const { getAdminExamRuns } = require('./queries/GetAdminExamRunsQuery');
const { getAdminExamRunDetail } = require('./queries/GetAdminExamRunDetailQuery');
const { getStudentExamRunDetail } = require('./queries/GetStudentExamRunDetailQuery');
const { DisqualifyStudentDirect } = require('./mutations/DisqualifyStudentMutation');
const { getStudentExamSummaries } = require('./queries/GetStudentExamSummariesQuery');
const { getStudentAnswersComparison } = require('./queries/GetStudentAnswersComparisonQuery');
const { getOfflineStudentsQuery, getStudentExamsForOfflineQuery } = require('./queries/OfflineExamQueries');
const { submitOfflineExamByAdminMutation, deleteOfflineExamSubmissionMutation } = require('./mutations/OfflineExamMutations');
const { getStudentCertificateDetails, generateStudentCertificate } = require('./queries/CertificateQuery');
const { getCountryAdminDataList, getCountryAdminDataByCountry } = require('./queries/CountryAdminDataQuery');
const { UpsertCountryAdminData } = require('./mutations/CountryAdminDataMutation');

// Inbox mutations and queries
const { sendInboxMessage, deleteInboxMessage, markInboxMessageAsRead } = require('./mutations/InboxMutation');
const { getUserInboxMessages, getAdminInboxMessages, getAdminInboxMessagesCount, getInboxMessageStats, getUnreadMessageCount, getInboxFilterOptions } = require('./queries/InboxQuery');

// Recipient count and push notifications
const { getRecipientCount } = require('./queries/RecipientCountQuery');
const Mutation = new GraphQLObjectType({
  name: "Mutation",
  fields: {
    register: Register,
    login: Login,
    adminLogin: AdminLogin,
    createAdmin: CreateAdmin,
    updateAdmin: UpdateAdmin,
    deleteAdmin: DeleteAdmin,
    verifyotp: VerifyOtp,
    addCountry: AddCountry,
    deleteCountry: DeleteCountry,
    updateCountry: UpdateCountry,
    bulkUpdateCountries: BulkUpdateCountries,
    CreateOrder,
    VerifyPayment,
    ForgotPassword,
    ResetPassword,
    AddExamPackage,
    UpdateExamPackage,
    DeleteExamPackage,
    UpsertExamPackageCountry,
    BulkUpsertExamPackageCountries,
    DeleteExamPackageCountry,
    
    // Add new subject mutations
    AddSubject,
    UpdateSubject,
    DeleteSubject,
    AddMainTopic,
    UpdateMainTopic,
    DeleteMainTopic,
    AddSubTopic,
    UpdateSubTopic,
    DeleteSubTopic,
    UpdateUser,
    AddUser ,
    ResendVerificationOtp,
    createExam,updateExam, deleteExam,
    createQuestion,updateQuestion, deleteQuestion,
    createCaseStudyParagraph,
    updateCaseStudyParagraph,
    deleteCaseStudyParagraph,
    
    // Chat mutations
    startNewConversation,
    sendMessage,
    closeConversation,
    reopenConversation,
    claimConversation,
    markMessagesAsRead,
    triggerConversationCleanup,
    createPresetQuestion,
    updatePresetQuestion,
    deletePresetQuestion,

     CreateReferral,
  UpdateReferral,
  DeleteReferral,
  submitExam,
  startExam,
  startAdminExam,
  submitAdminExam,
  disqualifyStudent: DisqualifyStudentDirect,
  submitOfflineExamByAdmin: submitOfflineExamByAdminMutation,
    deleteOfflineExamSubmission: deleteOfflineExamSubmissionMutation,
    addZone: AddZone,
    updateZone: UpdateZone,
    deleteZone: DeleteZone,
    addSchool: AddSchool,
    updateSchool: UpdateSchool,
    deleteSchool: DeleteSchool,
    UpsertCountryAdminData,
    BulkUpsertCountryClassLevels,
    
    // Inbox mutations
    sendInboxMessage,
    deleteInboxMessage,
    markInboxMessageAsRead,
  },
});

const RootQuery = new GraphQLObjectType({
  name: "Query",
  fields: {
    getAllUsers,
    countries: getAllCountries,
    getAllExamPackages,
    getExamPackageById,
    getExamPackageCountries,
    getUserPackageByClassAndCountry,
    getExamPackagesAdmin,
    getExamPackageCountriesAdmin,
    
    // Add new subject queries
    getAllSubjects,
    getSubjectById,
    getAllExams, 
    getExamById,
    ...EmailTrackingQuery,
    getAllAdmins,
    getAdminById,
    getQuestionByNumber,
    getExamQuestions,
    getExamsByPackageAndClass,
    getCaseStudyParagraphs,

    
    // Chat queries
    getPresetQuestions: ChatQuery.getPresetQuestions,
    getMyConversations: ChatQuery.getMyConversations,
    getConversationMessages: ChatQuery.getConversationMessages,
    getAllConversationsAdmin: ChatQuery.getAllConversationsAdmin,
    getConversationStats: ChatQuery.getConversationStats,
    getConversationCleanupStats,
    getStudentById: ChatQuery.getStudentById,
    
    
    GetAllReferrals,
   GetReferralById,
   GetReferralByCode,
   GetReferralsByUserId,
   GetStudentsByReferrerUserId,
    getUserDesignMock,
    getUserExamData,
    checkRunningExam,
    checkRunningAdminExam,
    getAdminExamRuns,
    getAdminExamRunDetail,
    getStudentExamSummaries,
    getOfflineStudents: getOfflineStudentsQuery,
    getStudentExamsForOffline: getStudentExamsForOfflineQuery,
    getStudentAnswersComparison,
    getStudentExamRunDetail,
    getStudentCertificateDetails,
    generateStudentCertificate,
    GetFeeReceiptByStudent,
    getCountryAdminDataList,
    getCountryAdminDataByCountry,

    // Utility
    serverTime,
    serverTimeWithZone
    ,
    getTimezones
    ,
    getZonesByCountry
    ,
    getSchoolsByZone,
    getSchoolsByZoneAdmin
    ,
    getCountryClassLevels,
    getClassDropdownByCountry,
    getClassTitleByStudentId,
    
    // Inbox queries
    getUserInboxMessages,
    getAdminInboxMessages,
    getAdminInboxMessagesCount,
    getInboxMessageStats,
    getUnreadMessageCount,
    getInboxFilterOptions,
    
    // Recipient count query
    getRecipientCount,
  },
});

module.exports = new GraphQLSchema({
  query: RootQuery,
  mutation: Mutation,
});
