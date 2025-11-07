// const { GraphQLInt, GraphQLNonNull } = require("graphql");
// const RealExamDataResponseType = require("../types/RealExamDataResponseType");
// const { StudentExam, Exam, StudentAnswer, Question } = require("../models");

// // Returns real exam data for a student
// const getUserExamData = {
//   type: RealExamDataResponseType,
//   args: {
//     studentId: { type: new GraphQLNonNull(GraphQLInt) },
//     examId: { type: GraphQLInt }, // Optional: if not provided, get the most recent completed exam
//   },
//   async resolve(_, { studentId, examId }) {
//     try {
//       // Build where condition for StudentExam
//       const whereCondition = {
//         studentId,
//         status: 'COMPLETED'
//       };

//       // If examId is provided, filter by it
//       if (examId) {
//         whereCondition.examId = examId;
//       }

//       // Find the most recent completed exam for this student
//       const studentExam = await StudentExam.findOne({
//         where: whereCondition,
//         include: [{
//           model: Exam,
//           as: 'exam',
//           attributes: ['id', 'title', 'examCategory', 'examDate', 'examTime', 'totalQuestions', 'totalMarks']
//         }],
//         order: [['submittedAt', 'DESC']] // Get the most recent completed exam
//       });

//       if (!studentExam) {
//         return {
//           success: false,
//           examId: examId || null,
//           message: "No completed exam found for this student",
//           data: null,
//         };
//       }

//       // Get all answers for this student exam
//       const studentAnswers = await StudentAnswer.findAll({
//         where: { studentExamId: studentExam.id },
//         include: [{
//           model: Question,
//           as: 'question',
//           attributes: ['id', 'marks']
//         }]
//       });

//       // Calculate scoring metrics
//       const totalQuestions = studentExam.exam.totalQuestions || studentAnswers.length;
//       const correctAnswers = studentAnswers.filter(answer => answer.isCorrect).length;
//       const incorrectAnswers = totalQuestions - correctAnswers;
//       const totalMarks = studentExam.score || 0;
//       const totalPossibleMarks = studentExam.exam.totalMarks || studentAnswers.reduce((sum, answer) => sum + (answer.question?.marks || 0), 0);
      
//       // Calculate percentage
//       const percentage = totalPossibleMarks > 0 ? (totalMarks / totalPossibleMarks) * 100 : 0;
      
//       // Determine result based on 60% passing condition
//       const result = percentage >= 60 ? "pass" : "failed";

//       // Determine status
//       const status = "completed";

//       // Format date and time
//       const examDate = studentExam.exam.examDate || studentExam.submittedAt;
//       const formattedDate = examDate ? new Date(examDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
//       const examTime = studentExam.exam.examTime || "10:00";

//       return {
//         success: true,
//         examId: studentExam.examId,
//         message: "Real exam data retrieved successfully",
//         data: {
//           name: studentExam.exam.title || "Exam",
//           type: studentExam.exam.examCategory || "mock",
//           date: formattedDate,
//           time: examTime,
//           status: status,
//           marks: totalMarks,
//           totalQuestions: totalQuestions,
//           correctAnswers: correctAnswers,
//           incorrectAnswers: incorrectAnswers,
//           percentage: Math.round(percentage * 100) / 100, // Round to 2 decimal places
//           result: result,
//           examid:examId
//         },
//       };
//     } catch (error) {
//       console.error('Error fetching real exam data:', error);
//       return {
//         success: false,
//         examId: examId || null,
//         message: `Error retrieving exam data: ${error.message}`,
//         data: null,
//       };
//     }
//   },
// };

// module.exports = { getUserExamData };
// const { GraphQLInt, GraphQLNonNull, GraphQLList } = require("graphql");
// const RealExamDataResponseType = require("../types/RealExamDataResponseType");
// const { StudentExam, Exam, StudentAnswer, Question } = require("../models");

// // Helper function to process exam data
// const processExamData = async (studentExam) => {
//   // Get all answers for this student exam
//   const studentAnswers = await StudentAnswer.findAll({
//     where: { studentExamId: studentExam.id },
//     include: [{
//       model: Question,
//       as: 'question',
//       attributes: ['id', 'marks']
//     }]
//   });

//   // Calculate scoring metrics
//   const totalQuestions = studentExam.exam.totalQuestions || studentAnswers.length;
//   const correctAnswers = studentAnswers.filter(answer => answer.isCorrect).length;
//   const incorrectAnswers = totalQuestions - correctAnswers;
//   const totalMarks = studentExam.score || 0;
//   const totalPossibleMarks = studentExam.exam.totalMarks || 
//     studentAnswers.reduce((sum, answer) => sum + (answer.question?.marks || 0), 0);
  
//   // Calculate percentage
//   const percentage = totalPossibleMarks > 0 ? (totalMarks / totalPossibleMarks) * 100 : 0;
  
//   // Determine result based on status and percentage
//   let result = "pending";
//   if (studentExam.status === 'COMPLETED') {
//     result = percentage >= 60 ? "pass" : "failed";
//   } else if (studentExam.status === 'IN_PROGRESS') {
//     result = "in-progress";
//   } else {
//     result = "not-started";
//   }

//   // Determine status
//   const status = studentExam.status.toLowerCase().replace('_', '-');

//   // Format date and time
//   const examDate = studentExam.exam.examDate || studentExam.submittedAt || studentExam.startedAt;
//   const formattedDate = examDate ? 
//     new Date(examDate).toISOString().split('T')[0] : 
//     new Date().toISOString().split('T')[0];
//   const examTime = studentExam.exam.examTime || "10:00";

//   return {
//     name: studentExam.exam.title || "Exam",
//     type: studentExam.exam.examCategory || "mock",
//     date: formattedDate,
//     time: examTime,
//     status: status,
//     marks: totalMarks,
//     totalQuestions: totalQuestions,
//     correctAnswers: correctAnswers,
//     incorrectAnswers: incorrectAnswers,
//     percentage: Math.round(percentage * 100) / 100,
//     result: result,
//     examid: studentExam.examId
//   };
// };

// // Returns real exam data for a student
// const getUserExamData = {
//   type: RealExamDataResponseType,
//   args: {
//     studentId: { type: new GraphQLNonNull(GraphQLInt) },
//     examId: { type: GraphQLInt }, // Optional: if provided, get specific exam; else get all exams
//   },
//   async resolve(_, { studentId, examId }) {
//     try {
//       // If examId is provided, fetch specific exam
//       if (examId) {
//         const whereCondition = {
//           studentId,
//           examId
//         };

//         const studentExam = await StudentExam.findOne({
//           where: whereCondition,
//           include: [{
//             model: Exam,
//             as: 'exam',
//             attributes: [
//               'id', 'title', 'examCategory', 'examDate', 
//               'examTime', 'totalQuestions', 'totalMarks'
//             ]
//           }],
//           order: [['createdAt', 'DESC']]
//         });

//         if (!studentExam) {
//           return {
//             success: false,
//             examId: examId,
//             message: "No exam found for this student with the given exam ID",
//             data: null,
//             allExams: []
//           };
//         }

//         const examData = await processExamData(studentExam);

//         return {
//           success: true,
//           examId: examId,
//           message: "Exam data retrieved successfully",
//           data: examData,
//           allExams: [examData]
//         };
//       } 
//       // If no examId provided, fetch all exams for the student
//       else {
//         const studentExams = await StudentExam.findAll({
//           where: { studentId },
//           include: [{
//             model: Exam,
//             as: 'exam',
//             attributes: [
//               'id', 'title', 'examCategory', 'examDate', 
//               'examTime', 'totalQuestions', 'totalMarks'
//             ]
//           }],
//           order: [['createdAt', 'DESC']]
//         });

//         if (!studentExams || studentExams.length === 0) {
//           return {
//             success: false,
//             examId: null,
//             message: "No exams found for this student",
//             data: null,
//             allExams: []
//           };
//         }

//         // Process all exams
//         const allExamsData = await Promise.all(
//           studentExams.map(exam => processExamData(exam))
//         );

//         // Return the most recent exam as primary data
//         return {
//           success: true,
//           examId: null,
//           message: `Retrieved ${allExamsData.length} exam(s) for the student`,
//           data: allExamsData[0], // Most recent exam
//           allExams: allExamsData
//         };
//       }
//     } catch (error) {
//       console.error('Error fetching exam data:', error);
//       return {
//         success: false,
//         examId: examId || null,
//         message: `Error retrieving exam data: ${error.message}`,
//         data: null,
//         allExams: []
//       };
//     }
//   },
// };

// module.exports = { getUserExamData };
// const { GraphQLInt, GraphQLNonNull, GraphQLList } = require("graphql");
// const RealExamDataResponseType = require("../types/RealExamDataResponseType");
// const { StudentExam, Exam, StudentAnswer, Question, User } = require("../models");
// const { Op } = require("sequelize");

// // Helper function to calculate total marks from exam questions
// const calculateExamTotalMarks = async (examId) => {
//   const questions = await Question.findAll({
//     where: { examId },
//     attributes: ['marks']
//   });
  
//   //return questions.reduce((sum, question) => sum + (question.marks || 0), 0);
//   return questions.reduce((sum, question) => {
//     const marks = question.marks;
//     // Handle null, undefined, or invalid marks values
//     if (marks === null || marks === undefined || isNaN(marks)) {
//       return sum;
//     }
//     return sum + Number(marks);
//   }, 0);
// };

// // Helper function to process exam data from StudentExam
// const processExamData = async (studentExam, isOnlineExam) => {
//   // Get all answers for this student exam
//   const studentAnswers = await StudentAnswer.findAll({
//     where: { studentExamId: studentExam.id },
//     include: [{
//       model: Question,
//       as: 'question',
//       attributes: ['id', 'marks']
//     }]
//   });

//   // Calculate total marks from exam questions
//   const examTotalMarks = await calculateExamTotalMarks(studentExam.examId);

//   // Calculate scoring metrics
//   const totalQuestions = studentExam.exam.totalQuestions || studentAnswers.length;
//   const correctAnswers = studentAnswers.filter(answer => answer.isCorrect).length;
//   const incorrectAnswers = totalQuestions - correctAnswers;
//   const totalMarks = studentExam.score || 0;
  
//   // Calculate percentage based on actual exam total marks
//   const percentage = examTotalMarks > 0 ? (totalMarks / examTotalMarks) * 100 : 0;
  
//   // Determine result based on status and percentage
//   let result = "pending";
//   if (studentExam.status === 'COMPLETED') {
//     result = percentage >= 60 ? "passed" : "failed";
//   } else if (studentExam.status === 'IN_PROGRESS') {
//     result = "in-progress";
//   } else {
//     result = "not-started";
//   }

//   const status = studentExam.status.toLowerCase().replace('_', '-');

//   const examDate = studentExam.exam.examDate || studentExam.submittedAt || studentExam.startedAt;
//   const formattedDate = examDate ? 
//     new Date(examDate).toISOString().split('T')[0] : 
//     new Date().toISOString().split('T')[0];
//   const examTime = studentExam.exam.examTime || "10:00";

//   return {
//     name: studentExam.exam.title || "Exam",
//     type: studentExam.exam.examCategory || "mock",
//     duration:studentExam.exam.duration || 0,
//     date: formattedDate,
//     time: examTime,
//     status: status,
//     marks: totalMarks,
//     examTotalMarks: examTotalMarks, // Total marks calculated from questions
//     totalQuestions: totalQuestions,
//     correctAnswers: correctAnswers,
//     incorrectAnswers: incorrectAnswers,
//     percentage: Math.round(percentage * 100) / 100,
//     result: result,
//     examid: studentExam.examId,
//     isOnlineExam: Boolean(isOnlineExam)
//   };
// };

// const processUpcomingExam = async (exam, isOnlineExam) => {
//   // Calculate total marks from exam questions
//   const examTotalMarks = await calculateExamTotalMarks(exam.id);

//   // Format date and time
//   const formattedDate = exam.examDate ? 
//     new Date(exam.examDate).toISOString().split('T')[0] : 
//     new Date().toISOString().split('T')[0];
//   const examTime = exam.examTime || "10:00";

//   return {
//     name: exam.title || "Exam",
//     type: exam.examCategory || "mock",
//     duration:exam.duration || 0,
//     date: formattedDate,
//     time: examTime,
//     status: "upcoming",
//     marks: 0,
//     examTotalMarks: examTotalMarks, // Total marks calculated from questions
//     totalQuestions: exam.totalQuestions || 0,
//     correctAnswers: 0,
//     incorrectAnswers: 0,
//     percentage: 0,
//     result: "upcoming",
//     examid: exam.id,
//     isOnlineExam: Boolean(isOnlineExam)
//   };
// };

// // Returns real exam data for a student
// const getUserExamData = {
//   type: RealExamDataResponseType,
//   args: {
//     studentId: { type: new GraphQLNonNull(GraphQLInt) },
//     examId: { type: GraphQLInt }, // Optional: if provided, get specific exam; else get all exams
//   },
//   async resolve(_, { studentId, examId }) {
//     try {
//       let packageId = null;
//       let fetchAllExams = false;

//       // Try to get student info
//       const student = await User.findByPk(studentId);
      
//       if (!student) {
//         return {
//           success: false,
//           examId: examId || null,
//           message: "Student not found",
//           data: null,
//           allExams: []
//         };
//       }

//       // Derive class and country filters from student record
//       const studentClassId = typeof student.class === 'number' ? student.class : null;
//       const studentClassStr = studentClassId != null ? String(studentClassId) : (typeof student.class === 'string' ? student.class : null);
//       const studentCountry = student.country || null;
//       const studentIsOnlineExam = Boolean(student.isOnlineExam);

//       // Check if User model has packageId field
//       if (student.packageId) {
//         packageId = student.packageId;
//       } 
//       // If not, try to infer from any attempted exam
//       else {
//         const anyStudentExam = await StudentExam.findOne({
//           where: { studentId },
//           include: [{
//             model: Exam,
//             as: 'exam',
//             attributes: ['packageId']
//           }]
//         });
        
//         if (anyStudentExam && anyStudentExam.exam) {
//           packageId = anyStudentExam.exam.packageId;
//         } else {
//           // No packageId found anywhere - fetch all published exams as fallback
//           fetchAllExams = true;
//         }
//       }

//       // Always fetch all exams for the student
//       {
//         // Get all attempted exams
//         const studentExams = await StudentExam.findAll({
//           where: { studentId },
//           include: [{
//             model: Exam,
//             as: 'exam',
//             attributes: [
//               'id', 'title', 'examCategory', 'examDate', 
//               'examTime', 'totalQuestions', 'totalMarks','duration','country','class','classId','published','packageId'
//             ]
//           }],
//           order: [['createdAt', 'DESC']]
//         });

//         // Filter attempted exams to only student's class/country and published
//         const filteredStudentExams = studentExams.filter(se => {
//           const ex = se.exam;
//           if (!ex) return false; // guard against null exam
//           const matchesCountry = studentCountry ? ex.country === studentCountry : true;
//           const matchesClass = (studentClassStr ? ex.class === studentClassStr : true) || (studentClassId != null ? ex.classId === studentClassId : true);
//           return ex.published === true && matchesCountry && matchesClass;
//         });

//         // Get IDs of attempted exams (filtered)
//         const attemptedExamIds = filteredStudentExams.map(se => se.examId);

//         // Get all published exams from student's package or all exams
//         let allPackageExams;
        
//         if (packageId) {
//           // Filter exams by student's package, class and country
//           const where = {
//             packageId: packageId,
//             published: true
//           };
//           if (studentCountry) where.country = studentCountry;
//           // Apply class filter using either string or id
//           if (studentClassStr || studentClassId != null) {
//             where[Op.or] = [];
//             if (studentClassStr) where[Op.or].push({ class: studentClassStr });
//             if (studentClassId != null) where[Op.or].push({ classId: studentClassId });
//           }

//           allPackageExams = await Exam.findAll({
//             where,
//             attributes: [
//               'id', 'title', 'examCategory', 'examDate', 
//               'examTime', 'totalQuestions', 'totalMarks','duration','country','class','classId','published','packageId'
//             ],
//             order: [['examDate', 'DESC'], ['createdAt', 'DESC']]
//           });
//         } else if (fetchAllExams) {
//           // Fallback: get all published exams if no packageId
//           const where = { published: true };
//           if (studentCountry) where.country = studentCountry;
//           if (studentClassStr || studentClassId != null) {
//             where[Op.or] = [];
//             if (studentClassStr) where[Op.or].push({ class: studentClassStr });
//             if (studentClassId != null) where[Op.or].push({ classId: studentClassId });
//           }

//           allPackageExams = await Exam.findAll({
//             where,
//             attributes: [
//               'id', 'title', 'examCategory', 'examDate', 
//               'examTime', 'totalQuestions', 'totalMarks','duration','country','class','classId','published','packageId'
//             ],
//             order: [['examDate', 'DESC'], ['createdAt', 'DESC']]
//           });
//         } else {
//           allPackageExams = [];
//         }

//         // Filter upcoming exams (not attempted yet)
//         const upcomingExams = allPackageExams.filter(exam => !attemptedExamIds.includes(exam.id));

//         // Process attempted exams
//         const attemptedExamsData = await Promise.all(
//           filteredStudentExams.map(exam => processExamData(exam, studentIsOnlineExam))
//         );

//         // Process upcoming exams
//         const upcomingExamsData = await Promise.all(
//           upcomingExams.map(exam => processUpcomingExam(exam, studentIsOnlineExam))
//         );

//         // Combine all exams
//         const allExamsData = [...attemptedExamsData, ...upcomingExamsData];

//         if (allExamsData.length === 0) {
//           return {
//             success: false,
//             examId: examId || null,
//             message: "No exams found for this student",
//             data: null,
//             allExams: []
//           };
//         }

//         // If examId is provided, filter to return only that exam
//         if (examId) {
//           const specificExam = allExamsData.find(exam => exam.examid === examId);
//           if (specificExam) {
//             return {
//               success: true,
//               examId: examId,
//               message: "Exam data retrieved successfully",
//               data: specificExam,
//               allExams: allExamsData
//             };
//           }

//           // Fallback: fetch given examId directly to preserve existing flow
//           const directExam = await Exam.findByPk(examId);
//           if (directExam) {
//             // If student has attempted this exam, return attempted data
//             const attempted = await StudentExam.findOne({
//               where: { studentId, examId },
//               include: [{
//                 model: Exam,
//                 as: 'exam',
//                 attributes: ['id','title','examCategory','examDate','examTime','totalQuestions','totalMarks','duration']
//               }]
//             });
//             const data = attempted ? await processExamData(attempted, studentIsOnlineExam) : await processUpcomingExam(directExam, studentIsOnlineExam);
//             return {
//               success: true,
//               examId: examId,
//               message: "Exam data retrieved successfully",
//               data,
//               allExams: allExamsData
//             };
//           }

//           return {
//             success: false,
//             examId: examId,
//             message: "No exam found with the given exam ID",
//             data: null,
//             allExams: []
//           };
//         }

//         // Return all exams
//         return {
//           success: true,
//           examId: null,
//           message: `Retrieved ${allExamsData.length} exam(s) for the student (${attemptedExamsData.length} attempted, ${upcomingExamsData.length} upcoming)`,
//           data: allExamsData[0], // Most recent exam
//           allExams: allExamsData
//         };
//       }
//     } catch (error) {
//       console.error('Error fetching exam data:', error);
//       return {
//         success: false,
//         examId: examId || null,
//         message: `Error retrieving exam data: ${error.message}`,
//         data: null,
//         allExams: []
//       };
//     }
//   },
// };

// module.exports = { getUserExamData };
// const { GraphQLInt, GraphQLNonNull } = require("graphql");
// const RealExamDataResponseType = require("../types/RealExamDataResponseType");
// const { StudentExam, Exam, StudentAnswer, Question, User } = require("../models");
// const { Op } = require("sequelize");

// // Configuration: Set to true to show all exams if no upcoming exams in student's package
// const INCLUDE_ALL_EXAMS_IF_NO_UPCOMING = true;

// // 🧮 Helper: calculate total marks
// const calculateExamTotalMarks = async (examId) => {
//   console.log(`➡️ [calculateExamTotalMarks] Calculating for examId=${examId}`);
//   const questions = await Question.findAll({
//     where: { examId },
//     attributes: ['marks']
//   });
//   const totalMarks = questions.reduce((sum, question) => {
//     const marks = question.marks;
//     if (marks === null || marks === undefined || isNaN(marks)) return sum;
//     return sum + Number(marks);
//   }, 0);
//   console.log(`✅ [calculateExamTotalMarks] examId=${examId}, totalMarks=${totalMarks}`);
//   return totalMarks;
// };

// // 🧾 Helper: process attempted exam data
// const processExamData = async (studentExam, isOnlineExam) => {
//   console.log(`➡️ [processExamData] Processing attempted examId=${studentExam.examId} for studentExamId=${studentExam.id}`);
//   const studentAnswers = await StudentAnswer.findAll({
//     where: { studentExamId: studentExam.id },
//     include: [{ model: Question, as: 'question', attributes: ['id', 'marks'] }]
//   });
//   console.log(`🧮 [processExamData] Found ${studentAnswers.length} student answers`);

//   const examTotalMarks = await calculateExamTotalMarks(studentExam.examId);
//   const totalQuestions = studentExam.exam.totalQuestions || studentAnswers.length;
//   const correctAnswers = studentAnswers.filter(a => a.isCorrect).length;
//   const incorrectAnswers = totalQuestions - correctAnswers;
//   const totalMarks = studentExam.score || 0;
//   const percentage = examTotalMarks > 0 ? (totalMarks / examTotalMarks) * 100 : 0;

//   let result = "pending";
//   if (studentExam.status === 'COMPLETED') result = percentage >= 60 ? "passed" : "failed";
//   else if (studentExam.status === 'IN_PROGRESS') result = "in-progress";
//   else result = "not-started";

//   const examDate = studentExam.exam.examDate || studentExam.submittedAt || studentExam.startedAt;
//   const formattedDate = examDate ? new Date(examDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];

//   console.log(`✅ [processExamData] Done examId=${studentExam.examId}, result=${result}`);

//   return {
//     name: studentExam.exam.title || "Exam",
//     type: studentExam.exam.examCategory || "mock",
//     duration: studentExam.exam.duration || 0,
//     date: formattedDate,
//     time: studentExam.exam.examTime || "10:00",
//     status: studentExam.status.toLowerCase().replace('_', '-'),
//     marks: totalMarks,
//     examTotalMarks,
//     totalQuestions,
//     correctAnswers,
//     incorrectAnswers,
//     percentage: Math.round(percentage * 100) / 100,
//     result,
//     examid: studentExam.examId,
//     isOnlineExam: Boolean(isOnlineExam)
//   };
// };

// // 🧾 Helper: process upcoming exam data
// const processUpcomingExam = async (exam, isOnlineExam) => {
//   console.log(`➡️ [processUpcomingExam] Preparing upcoming examId=${exam.id}`);
//   const examTotalMarks = await calculateExamTotalMarks(exam.id);
//   const formattedDate = exam.examDate ? new Date(exam.examDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
//   return {
//     name: exam.title || "Exam",
//     type: exam.examCategory || "mock",
//     duration: exam.duration || 0,
//     date: formattedDate,
//     time: exam.examTime || "10:00",
//     status: "upcoming",
//     marks: 0,
//     examTotalMarks,
//     totalQuestions: exam.totalQuestions || 0,
//     correctAnswers: 0,
//     incorrectAnswers: 0,
//     percentage: 0,
//     result: "upcoming",
//     examid: exam.id,
//     isOnlineExam: Boolean(isOnlineExam)
//   };
// };

// // 🎯 Main resolver
// const getUserExamData = {
//   type: RealExamDataResponseType,
//   args: {
//     studentId: { type: new GraphQLNonNull(GraphQLInt) },
//     examId: { type: GraphQLInt },
//   },
//   async resolve(_, { studentId, examId }) {
//     console.log(`🚀 [getUserExamData] Start studentId=${studentId}, examId=${examId || "ALL"}`);
//     try {
//       let packageId = null;
//       let fetchAllExams = false;

//       const student = await User.findByPk(studentId);
//       if (!student) {
//         console.warn(`⚠️ [getUserExamData] Student not found studentId=${studentId}`);
//         return { success: false, message: "Student not found", data: null, allExams: [] };
//       }

//       const studentClassId = typeof student.class === 'number' ? student.class : null;
//       const studentClassStr = studentClassId != null ? String(studentClassId) : (typeof student.class === 'string' ? student.class : null);
//       const studentCountry = student.country || null;
//       const studentIsOnlineExam = Boolean(student.isOnlineExam);

//       console.log(`👩‍🎓 [Student Info] classId=${studentClassId}, classStr=${studentClassStr}, country=${studentCountry}, packageId=${student.packageId}`);

//       if (student.packageId) {
//         packageId = student.packageId;
//       } else {
//         console.log("🔍 [Package Check] No direct packageId found, inferring from previous exams...");
//         const anyStudentExam = await StudentExam.findOne({
//           where: { studentId },
//           include: [{ model: Exam, as: 'exam', attributes: ['packageId'] }]
//         });
//         if (anyStudentExam?.exam?.packageId) {
//           packageId = anyStudentExam.exam.packageId;
//           console.log(`✅ [Package Found] Inferred packageId=${packageId}`);
//         } else {
//           fetchAllExams = true;
//           console.warn("⚠️ [Package Missing] Falling back to all published exams");
//         }
//       }

//       console.log("📥 [Fetching Student Exams]");
//       const studentExams = await StudentExam.findAll({
//         where: { studentId },
//         include: [{
//           model: Exam,
//           as: 'exam',
//           attributes: [
//             'id', 'title', 'examCategory', 'examDate',
//             'examTime', 'totalQuestions', 'totalMarks', 'duration', 
//             'country', 'class', 'classId', 'published', 'packageId'
//           ]
//         }],
//         order: [['createdAt', 'DESC']]
//       });

//       console.log(`📊 [StudentExams] Found ${studentExams.length} exams`);

//       const filteredStudentExams = studentExams.filter(se => {
//         const ex = se.exam;
//         if (!ex) return false;
//         const matchesCountry = studentCountry ? ex.country === studentCountry : true;
//         const matchesClass = (studentClassStr ? ex.class === studentClassStr : true) || (studentClassId != null ? ex.classId === studentClassId : true);
//         return ex.published === true && matchesCountry && matchesClass;
//       });

//       console.log(`✅ [Filtered Student Exams] Count=${filteredStudentExams.length}`);

//       const attemptedExamIds = filteredStudentExams.map(se => se.examId);
//       console.log(`🧾 [AttemptedExamIds] ${attemptedExamIds.join(', ')}`);

//       let allPackageExams = [];
//       if (packageId) {
//         const where = { packageId, published: true };
//         if (studentCountry) where.country = studentCountry;
//         if (studentClassStr || studentClassId != null) {
//           where[Op.or] = [];
//           if (studentClassStr) where[Op.or].push({ class: studentClassStr });
//           if (studentClassId != null) where[Op.or].push({ classId: studentClassId });
//         }
//         console.log("📦 [Fetching Exams from Package]");
//         allPackageExams = await Exam.findAll({ where, order: [['examDate', 'DESC'], ['createdAt', 'DESC']] });
        
//         console.log(`📘 [Package Exams] Found ${allPackageExams.length}`);
        
//         // NEW: If no upcoming exams found in package, optionally expand search
//         if (INCLUDE_ALL_EXAMS_IF_NO_UPCOMING) {
//           const upcomingInPackage = allPackageExams.filter(exam => !attemptedExamIds.includes(exam.id));
          
//           if (upcomingInPackage.length === 0) {
//             console.log("⚠️ [No Upcoming in Package] Expanding search to all published exams");
//             const expandedWhere = { published: true };
//             if (studentCountry) expandedWhere.country = studentCountry;
//             if (studentClassStr || studentClassId != null) {
//               expandedWhere[Op.or] = [];
//               if (studentClassStr) expandedWhere[Op.or].push({ class: studentClassStr });
//               if (studentClassId != null) expandedWhere[Op.or].push({ classId: studentClassId });
//             }
//             allPackageExams = await Exam.findAll({ 
//               where: expandedWhere, 
//               order: [['examDate', 'DESC'], ['createdAt', 'DESC']] 
//             });
//             console.log(`📘 [Expanded Search] Found ${allPackageExams.length} total exams`);
//           }
//         }
//       } else if (fetchAllExams) {
//         const where = { published: true };
//         if (studentCountry) where.country = studentCountry;
//         if (studentClassStr || studentClassId != null) {
//           where[Op.or] = [];
//           if (studentClassStr) where[Op.or].push({ class: studentClassStr });
//           if (studentClassId != null) where[Op.or].push({ classId: studentClassId });
//         }
//         console.log("🌍 [Fetching All Published Exams]");
//         allPackageExams = await Exam.findAll({ where, order: [['examDate', 'DESC'], ['createdAt', 'DESC']] });
//       }

//       console.log(`📘 [AllPackageExams] Found ${allPackageExams.length}`);

//       const upcomingExams = allPackageExams.filter(exam => !attemptedExamIds.includes(exam.id));
//       console.log(`📅 [UpcomingExams] Found ${upcomingExams.length}`);

//       const attemptedExamsData = await Promise.all(filteredStudentExams.map(exam => processExamData(exam, studentIsOnlineExam)));
//       const upcomingExamsData = await Promise.all(upcomingExams.map(exam => processUpcomingExam(exam, studentIsOnlineExam)));

//       const allExamsData = [...attemptedExamsData, ...upcomingExamsData];
//       console.log(`✅ [Final Exams] total=${allExamsData.length} (attempted=${attemptedExamsData.length}, upcoming=${upcomingExamsData.length})`);

//       if (examId) {
//         const specificExam = allExamsData.find(exam => exam.examid === examId);
//         console.log(`🔎 [Specific Exam Check] Found=${!!specificExam}`);
//         if (specificExam) {
//           return { success: true, examId, message: "Exam data retrieved successfully", data: specificExam, allExams: allExamsData };
//         }
//       }

//       return {
//         success: true,
//         examId: null,
//         message: `Retrieved ${allExamsData.length} exams`,
//         data: allExamsData[0],
//         allExams: allExamsData
//       };

//     } catch (error) {
//       console.error('❌ [getUserExamData] Error:', error);
//       return {
//         success: false,
//         examId: examId || null,
//         message: `Error retrieving exam data: ${error.message}`,
//         data: null,
//         allExams: []
//       };
//     }
//   },
// };

// module.exports = { getUserExamData };
const { GraphQLInt, GraphQLNonNull } = require("graphql");
const RealExamDataResponseType = require("../types/RealExamDataResponseType");
const { StudentExam, Exam, StudentAnswer, Question, User } = require("../models");
const { Op } = require("sequelize");

// Configuration: Set to true to show all exams if no upcoming exams in student's package
const INCLUDE_ALL_EXAMS_IF_NO_UPCOMING = true;

// 🧮 Helper: calculate total marks
const calculateExamTotalMarks = async (examId) => {
  console.log(`➡️ [calculateExamTotalMarks] Calculating for examId=${examId}`);
  const questions = await Question.findAll({
    where: { examId },
    attributes: ['marks']
  });
  const totalMarks = questions.reduce((sum, question) => {
    const marks = question.marks;
    if (marks === null || marks === undefined || isNaN(marks)) return sum;
    return sum + Number(marks);
  }, 0);
  console.log(`✅ [calculateExamTotalMarks] examId=${examId}, totalMarks=${totalMarks}`);
  return totalMarks;
};

// 🧾 Helper: process attempted exam data
const processExamData = async (studentExam, isOnlineExam) => {
  console.log(`➡️ [processExamData] Processing attempted examId=${studentExam.examId} for studentExamId=${studentExam.id}`);
  const studentAnswers = await StudentAnswer.findAll({
    where: { studentExamId: studentExam.id },
    include: [{ model: Question, as: 'question', attributes: ['id', 'marks'] }]
  });
  console.log(`🧮 [processExamData] Found ${studentAnswers.length} student answers`);

  const examTotalMarks = await calculateExamTotalMarks(studentExam.examId);
  const totalQuestions = studentExam.exam.totalQuestions || studentAnswers.length;
  const correctAnswers = studentAnswers.filter(a => a.isCorrect).length;
  const incorrectAnswers = totalQuestions - correctAnswers;
  const totalMarks = studentExam.score || 0;
  const percentage = examTotalMarks > 0 ? (totalMarks / examTotalMarks) * 100 : 0;

  let result = "pending";
  if (studentExam.status === 'COMPLETED') result = percentage >= 60 ? "passed" : "failed";
  else if (studentExam.status === 'IN_PROGRESS') result = "in-progress";
  else result = "not-started";

  const examDate = studentExam.exam.examDate || studentExam.submittedAt || studentExam.startedAt;
  const formattedDate = examDate ? new Date(examDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];

  console.log(`✅ [processExamData] Done examId=${studentExam.examId}, result=${result}`);

  return {
    name: studentExam.exam.title || "Exam",
    type: studentExam.exam.examCategory || "mock",
    duration: studentExam.exam.duration || 0,
    date: formattedDate,
    time: studentExam.exam.examTime || "10:00",
    status: studentExam.status.toLowerCase().replace('_', '-'),
    marks: totalMarks,
    examTotalMarks,
    totalQuestions,
    correctAnswers,
    incorrectAnswers,
    percentage: Math.round(percentage * 100) / 100,
    result,
    examid: studentExam.examId,
    isOnlineExam: Boolean(isOnlineExam)
  };
};

// 🧾 Helper: process upcoming exam data
const processUpcomingExam = async (exam, isOnlineExam) => {
  console.log(`➡️ [processUpcomingExam] Preparing upcoming examId=${exam.id}`);
  const examTotalMarks = await calculateExamTotalMarks(exam.id);
  const formattedDate = exam.examDate ? new Date(exam.examDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
  return {
    name: exam.title || "Exam",
    type: exam.examCategory || "mock",
    duration: exam.duration || 0,
    date: formattedDate,
    time: exam.examTime || "10:00",
    status: "upcoming",
    marks: 0,
    examTotalMarks,
    totalQuestions: exam.totalQuestions || 0,
    correctAnswers: 0,
    incorrectAnswers: 0,
    percentage: 0,
    result: "upcoming",
    examid: exam.id,
    isOnlineExam: Boolean(isOnlineExam)
  };
};

// 🎯 Main resolver
const getUserExamData = {
  type: RealExamDataResponseType,
  args: {
    studentId: { type: new GraphQLNonNull(GraphQLInt) },
    examId: { type: GraphQLInt },
  },
  async resolve(_, { studentId, examId }) {
    console.log(`🚀 [getUserExamData] Start studentId=${studentId}, examId=${examId || "ALL"}`);
    try {
      let packageId = null;
      let fetchAllExams = false;

      const student = await User.findByPk(studentId);
      if (!student) {
        console.warn(`⚠️ [getUserExamData] Student not found studentId=${studentId}`);
        return { success: false, message: "Student not found", data: null, allExams: [] };
      }

      const studentClassId = typeof student.class === 'number' ? student.class : null;
      const studentClassStr = studentClassId != null ? String(studentClassId) : (typeof student.class === 'string' ? student.class : null);
      const studentCountry = student.country || null;
      const studentIsOnlineExam = Boolean(student.isOnlineExam);

      console.log(`👩‍🎓 [Student Info] classId=${studentClassId}, classStr=${studentClassStr}, country=${studentCountry}, packageId=${student.packageId}`);

      if (student.packageId) {
        packageId = student.packageId;
      } else {
        console.log("🔍 [Package Check] No direct packageId found, inferring from previous exams...");
        const anyStudentExam = await StudentExam.findOne({
          where: { studentId },
          include: [{ model: Exam, as: 'exam', attributes: ['packageId'] }]
        });
        if (anyStudentExam?.exam?.packageId) {
          packageId = anyStudentExam.exam.packageId;
          console.log(`✅ [Package Found] Inferred packageId=${packageId}`);
        } else {
          fetchAllExams = true;
          console.warn("⚠️ [Package Missing] Falling back to all published exams");
        }
      }

      console.log("📥 [Fetching Student Exams]");
      const studentExams = await StudentExam.findAll({
        where: { studentId },
        include: [{
          model: Exam,
          as: 'exam',
          attributes: [
            'id', 'title', 'examCategory', 'examDate',
            'examTime', 'totalQuestions', 'totalMarks', 'duration', 
            'country', 'class', 'classId', 'published', 'packageId'
          ]
        }],
        order: [['createdAt', 'DESC']]
      });

      console.log(`📊 [StudentExams] Found ${studentExams.length} exams`);

      const filteredStudentExams = studentExams.filter(se => {
        const ex = se.exam;
        if (!ex) return false;
        const matchesCountry = studentCountry ? ex.country === studentCountry : true;
        const matchesClass = (studentClassStr ? ex.class === studentClassStr : true) || (studentClassId != null ? ex.classId === studentClassId : true);
        return ex.published === true && matchesCountry && matchesClass;
      });

      console.log(`✅ [Filtered Student Exams] Count=${filteredStudentExams.length}`);

      const attemptedExamIds = filteredStudentExams.map(se => se.examId);
      console.log(`🧾 [AttemptedExamIds] ${attemptedExamIds.join(', ')}`);

      let allPackageExams = [];
      if (packageId) {
        const where = { packageId, published: true };
        if (studentCountry) where.country = studentCountry;
        if (studentClassStr || studentClassId != null) {
          where[Op.or] = [];
          if (studentClassStr) where[Op.or].push({ class: studentClassStr });
          if (studentClassId != null) where[Op.or].push({ classId: studentClassId });
        }
        console.log("📦 [Fetching Exams from Package]");
        allPackageExams = await Exam.findAll({ where, order: [['examDate', 'DESC'], ['createdAt', 'DESC']] });
        
        console.log(`📘 [Package Exams] Found ${allPackageExams.length}`);
        
        // NEW: If no upcoming exams found in package, optionally expand search
        if (INCLUDE_ALL_EXAMS_IF_NO_UPCOMING) {
          const upcomingInPackage = allPackageExams.filter(exam => !attemptedExamIds.includes(exam.id));
          
          if (upcomingInPackage.length === 0) {
            console.log("⚠️ [No Upcoming in Package] Expanding search to all published exams");
            const expandedWhere = { published: true };
            if (studentCountry) expandedWhere.country = studentCountry;
            if (studentClassStr || studentClassId != null) {
              expandedWhere[Op.or] = [];
              if (studentClassStr) expandedWhere[Op.or].push({ class: studentClassStr });
              if (studentClassId != null) expandedWhere[Op.or].push({ classId: studentClassId });
            }
            allPackageExams = await Exam.findAll({ 
              where: expandedWhere, 
              order: [['examDate', 'DESC'], ['createdAt', 'DESC']] 
            });
            console.log(`📘 [Expanded Search] Found ${allPackageExams.length} total exams`);
          }
        }
      } else if (fetchAllExams) {
        const where = { published: true };
        if (studentCountry) where.country = studentCountry;
        if (studentClassStr || studentClassId != null) {
          where[Op.or] = [];
          if (studentClassStr) where[Op.or].push({ class: studentClassStr });
          if (studentClassId != null) where[Op.or].push({ classId: studentClassId });
        }
        console.log("🌍 [Fetching All Published Exams]");
        allPackageExams = await Exam.findAll({ where, order: [['examDate', 'DESC'], ['createdAt', 'DESC']] });
      }

      console.log(`📘 [AllPackageExams] Found ${allPackageExams.length}`);

      // Check if student has passed Round 1 (for Round 2 eligibility)
      let hasPassedRound1 = false;
      for (const se of filteredStudentExams) {
        if (se.exam.examCategory === 'round-1' && se.status === 'COMPLETED') {
          const examTotalMarks = await calculateExamTotalMarks(se.examId);
          const score = se.score || 0;
          const percentage = examTotalMarks > 0 ? (score / examTotalMarks) * 100 : 0;
          if (percentage >= 60) {
            hasPassedRound1 = true;
            console.log(`✅ [Round 1 Passed] examId=${se.examId}, score=${score}/${examTotalMarks} (${percentage.toFixed(2)}%)`);
            break;
          }
        }
      }
      console.log(`🎯 [Round 1 Status] Passed=${hasPassedRound1}`);

      // Filter upcoming exams with Round 2 eligibility check
      const upcomingExams = allPackageExams.filter(exam => {
        // Skip if already attempted
        if (attemptedExamIds.includes(exam.id)) return false;
        
        // Round 2 requires passing Round 1
        if (exam.examCategory === 'round-2' && !hasPassedRound1) {
          console.log(`⛔ [Round 2 Blocked] examId=${exam.id} - Student hasn't passed Round 1`);
          return false;
        }
        
        // Mock exams (mock, mock2, mock3) and Round 1 have no restrictions
        return true;
      });
      console.log(`📅 [UpcomingExams] Found ${upcomingExams.length}`);

      const attemptedExamsData = await Promise.all(filteredStudentExams.map(exam => processExamData(exam, studentIsOnlineExam)));
      const upcomingExamsData = await Promise.all(upcomingExams.map(exam => processUpcomingExam(exam, studentIsOnlineExam)));

      const allExamsData = [...attemptedExamsData, ...upcomingExamsData];
      console.log(`✅ [Final Exams] total=${allExamsData.length} (attempted=${attemptedExamsData.length}, upcoming=${upcomingExamsData.length})`);

      if (examId) {
        const specificExam = allExamsData.find(exam => exam.examid === examId);
        console.log(`🔎 [Specific Exam Check] Found=${!!specificExam}`);
        if (specificExam) {
          return { success: true, examId, message: "Exam data retrieved successfully", data: specificExam, allExams: allExamsData };
        }
      }

      return {
        success: true,
        examId: null,
        message: `Retrieved ${allExamsData.length} exams`,
        data: allExamsData[0],
        allExams: allExamsData
      };

    } catch (error) {
      console.error('❌ [getUserExamData] Error:', error);
      return {
        success: false,
        examId: examId || null,
        message: `Error retrieving exam data: ${error.message}`,
        data: null,
        allExams: []
      };
    }
  },
};

module.exports = { getUserExamData };