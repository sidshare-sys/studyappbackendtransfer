const { GraphQLInt, GraphQLNonNull, GraphQLList } = require("graphql");
const moment = require('moment-timezone');
const RealExamDataResponseType = require("../types/RealExamDataResponseType");
const { StudentExam, Exam, StudentAnswer, Question, User, DisqualifiedStudent } = require("../models");
const { Op } = require("sequelize");

// Determine whether to show the Start button based on category and student mode
// New rules:
// - Online students: can start Round 1, Round 2, and Mock 1/2/3
// - Offline students: can start Mock 1/2/3 only (NOT Round 1/2)
const computeShowStartButton = (examCategory, isOnlineExam) => {
  const cat = String(examCategory || "")
    .toLowerCase()
    .trim()
    .replace(/[\s_-]+/g, ""); // normalize like "round-1"/"round 1" -> "round1"

  const isRound1 = cat === "round1";
  const isRound2 = cat === "round2";

  // Frontend persists Mock 1 as "mock"; also accept legacy "mock1"
  const isMock1 = cat === "mock" || cat === "mock1";
  const isMock2 = cat === "mock2";
  const isMock3 = cat === "mock3";

  const isAnyMock = isMock1 || isMock2 || isMock3;

  if (isOnlineExam) {
    // Online: rounds and all mocks allowed
    return isRound1 || isRound2 || isAnyMock;
  }

  // Offline: mocks only (NOT rounds)
  return isAnyMock;
};

// Normalize category labels to a canonical form for sorting
const normalizeCategoryForOrder = (examCategory) => {
  const cat = String(examCategory || "")
    .toLowerCase()
    .trim()
    .replace(/[\s_-]+/g, "");

  if (cat === "mock" || cat === "mock1") return "mock1"; // treat "mock" as Mock1
  if (cat === "mock2") return "mock2";
  if (cat === "mock3") return "mock3";
  if (cat === "round1") return "round1";
  if (cat === "round2") return "round2";
  return cat || "";
};

const CATEGORY_ORDER = ["mock1", "mock2", "mock3", "round1", "round2"];
const categoryRank = (typeOrCategory) => {
  const norm = normalizeCategoryForOrder(typeOrCategory);
  const idx = CATEGORY_ORDER.indexOf(norm);
  return idx === -1 ? 99 : idx;
};

// Check if Round 1 is failed (<60%) OR the student was disqualified in Round 1
const hasRound1FailedOrDisqualified = async (studentId) => {
  // Look across all attempts (any status) to locate Round 1 for this student
  const studentExams = await StudentExam.findAll({
    where: { studentId },
    include: [{
      model: Exam,
      as: 'exam',
      attributes: ['id', 'examCategory']
    }],
    order: [['createdAt', 'DESC']]
  });

  const round1Attempt = studentExams.find(se => {
    const cat = normalizeCategoryForOrder(se.exam?.examCategory);
    return cat === 'round1';
  });

  if (round1Attempt) {
    // If a Round 1 attempt exists, check disqualification for that exam first
    const disq = await DisqualifiedStudent.findOne({
      where: { studentId, examId: round1Attempt.examId, isDisqualified: true }
    });
    if (disq) return true;

    // If completed, compute failure based on <60%
    if (round1Attempt.status === 'COMPLETED') {
      const examTotalMarks = await calculateExamTotalMarks(round1Attempt.examId);
      const totalMarks = round1Attempt.score || 0;
      const percentage = examTotalMarks > 0 ? (totalMarks / examTotalMarks) * 100 : 0;
      return percentage < 60;
    }

    // Not completed and not disqualified → not blocked by failure/disqualification
    return false;
  }

  // No StudentExam entry found for Round 1; fallback: check any disqualification that targets a Round 1 exam
  const disqRows = await DisqualifiedStudent.findAll({
    where: { studentId, isDisqualified: true },
    attributes: ['examId']
  });
  for (const row of disqRows) {
    const exam = await Exam.findByPk(row.examId, { attributes: ['examCategory'] });
    if (normalizeCategoryForOrder(exam?.examCategory) === 'round1') {
      return true;
    }
  }

  return false;
};

// Helper function to calculate total marks from exam questions
const calculateExamTotalMarks = async (examId) => {
  const questions = await Question.findAll({
    where: { examId },
    attributes: ['marks']
  });
  
  //return questions.reduce((sum, question) => sum + (question.marks || 0), 0);
  return questions.reduce((sum, question) => {
    const marks = question.marks;
    // Handle null, undefined, or invalid marks values
    if (marks === null || marks === undefined || isNaN(marks)) {
      return sum;
    }
    return sum + Number(marks);
  }, 0);
};

const getRound1BlockInfo = async (studentId) => {
  const studentExams = await StudentExam.findAll({
    where: { studentId },
    include: [{
      model: Exam,
      as: 'exam',
      attributes: ['id', 'examCategory']
    }],
    order: [['createdAt', 'DESC']]
  });

  const round1Attempt = studentExams.find(se => {
    const cat = normalizeCategoryForOrder(se.exam?.examCategory);
    return cat === 'round1';
  });

  let disqualified = false;
  let failed = false;
  let inProgress = false;

  if (round1Attempt) {
    const disq = await DisqualifiedStudent.findOne({
      where: { studentId, examId: round1Attempt.examId, isDisqualified: true }
    });
    disqualified = Boolean(disq);

    if (round1Attempt.status === 'COMPLETED') {
      const examTotalMarks = await calculateExamTotalMarks(round1Attempt.examId);
      const totalMarks = round1Attempt.score || 0;
      const percentage = examTotalMarks > 0 ? (totalMarks / examTotalMarks) * 100 : 0;
      failed = percentage < 60;
    } else if (round1Attempt.status === 'IN_PROGRESS') {
      inProgress = true;
    }
  } else {
    const disqRows = await DisqualifiedStudent.findAll({
      where: { studentId, isDisqualified: true },
      attributes: ['examId']
    });
    for (const row of disqRows) {
      const exam = await Exam.findByPk(row.examId, { attributes: ['examCategory'] });
      if (normalizeCategoryForOrder(exam?.examCategory) === 'round1') {
        disqualified = true;
        break;
      }
    }
  }

  return { disqualified, failed, inProgress };
};

const computeStartButtonReason = async (examCategory, isOnlineExam, studentId, result) => {
  const norm = normalizeCategoryForOrder(examCategory);
  if (!isOnlineExam && (norm === 'round1' || norm === 'round2')) {
    return 'You selected the Offline Mode during registration. You cannot appear for the exam online. For assistance, please contact your school.';
  }
  if (norm === 'round2') {
    const info = await getRound1BlockInfo(studentId);
    if (info.disqualified) return 'You were disqualified in Round 1. You cannot appear for Round 2.';
    if (info.failed) return 'You failed Round 1. You cannot appear for Round 2.';
    if (info.inProgress) return 'Your Round 1 exam is still in progress. You cannot start Round 2.';
  }
  if (result === 'in-progress') return 'Your exam is already in progress.';
  if (result === 'passed') return 'You have already passed this exam.';
  if (result === 'failed') return 'You have already completed this exam and failed.';
  if (result === 'DISQUALIFY') return 'You have been disqualified from this exam.';
  return null;
};

const processExamData = async (studentExam, isOnlineExam) => {
  // Get all answers for this student exam
  const studentAnswers = await StudentAnswer.findAll({
    where: { studentExamId: studentExam.id },
    include: [{
      model: Question,
      as: 'question',
      attributes: ['id', 'marks']
    }]
  });

  // Calculate total marks from exam questions
  const examTotalMarks = await calculateExamTotalMarks(studentExam.examId);

  // Calculate scoring metrics
  const totalQuestions = studentExam.exam.totalQuestions || studentAnswers.length;
  const correctAnswers = studentAnswers.filter(answer => answer.isCorrect).length;
  const incorrectAnswers = totalQuestions - correctAnswers;
  const totalMarks = studentExam.score || 0;
  
  // Calculate percentage based on actual exam total marks
  const percentage = examTotalMarks > 0 ? (totalMarks / examTotalMarks) * 100 : 0;
  
  // Determine result based on status and percentage
  let result = "pending";
  const categoryNorm = normalizeCategoryForOrder(studentExam.exam.examCategory);
  const passThreshold = categoryNorm === 'round2' ? 80 : 60; // Round 2 requires 80%
  if (studentExam.status === 'COMPLETED') {
    result = percentage >= passThreshold ? "passed" : "failed";
  } else if (studentExam.status === 'IN_PROGRESS') {
    result = "in-progress";
  } else {
    result = "not-started";
  }

  let status = studentExam.status.toLowerCase().replace('_', '-');

  // Check disqualification for this student and exam
  let disqualificationReason = null;
  const disq = await DisqualifiedStudent.findOne({
    where: { studentId: studentExam.studentId, examId: studentExam.examId, isDisqualified: true }
  });
  if (disq) {
    status = 'DISQUALIFY';
    result = 'DISQUALIFY';
    disqualificationReason = disq.reason || null;
  }

  const examDate = studentExam.exam.examDate || studentExam.submittedAt || studentExam.startedAt;
  const formattedDate = examDate ? 
    new Date(examDate).toISOString().split('T')[0] : 
    new Date().toISOString().split('T')[0];
  const examTime = studentExam.exam.examTime || "10:00";

  let showStartButton = computeShowStartButton(
    studentExam.exam.examCategory,
    Boolean(isOnlineExam)
  );
  // Extra guard: hide Start if the exam is passed, failed, in-progress, or disqualified
  if (["passed", "failed", "in-progress", "DISQUALIFY"].includes(result)) {
    showStartButton = false;
  }
  // Block Round 2 start if Round 1 was failed
  if (normalizeCategoryForOrder(studentExam.exam.examCategory) === 'round2') {
    const blockedRound2 = await hasRound1FailedOrDisqualified(studentExam.studentId);
    if (blockedRound2) {
      showStartButton = false;
    }
  }

  const startButtonReason = showStartButton ? null : await computeStartButtonReason(
    studentExam.exam.examCategory,
    Boolean(isOnlineExam),
    studentExam.studentId,
    result
  );

  return {
    name: studentExam.exam.title || "Exam",
    type: studentExam.exam.examCategory || "mock",
    duration:studentExam.exam.duration || 0,
    date: formattedDate,
    time: examTime,
    status: status,
    marks: totalMarks,
    examTotalMarks: examTotalMarks, // Total marks calculated from questions
    totalQuestions: totalQuestions,
    correctAnswers: correctAnswers,
    incorrectAnswers: incorrectAnswers,
    percentage: Math.round(percentage * 100) / 100,
    result: result,
    disqualificationReason: disqualificationReason,
    examid: studentExam.examId,
    isOnlineExam: Boolean(isOnlineExam),
    showStartButton: showStartButton,
    startButtonReason: startButtonReason,
    showAnswerkey: Boolean(studentExam.exam && studentExam.exam.showAnswerkey)
  };
};

const processUpcomingExam = async (exam, isOnlineExam, studentId) => {
  // Calculate total marks from exam questions
  const examTotalMarks = await calculateExamTotalMarks(exam.id);

  // Format date and time
  const formattedDate = exam.examDate ? 
    new Date(exam.examDate).toISOString().split('T')[0] : 
    new Date().toISOString().split('T')[0];
  const examTime = exam.examTime || "10:00";

  // Default upcoming status/result
  let status = "upcoming";
  let result = "upcoming";
  let disqualificationReason = null;

  // Check if the student is disqualified for this exam
  if (studentId) {
    const disq = await DisqualifiedStudent.findOne({
      where: { studentId, examId: exam.id, isDisqualified: true }
    });
    if (disq) {
      status = 'DISQUALIFY';
      result = 'DISQUALIFY';
      disqualificationReason = disq.reason || null;
    }
  }

  let showStartButton = computeShowStartButton(
    exam.examCategory,
    Boolean(isOnlineExam)
  );
  // Extra guard: hide Start if not upcoming (e.g., disqualified)
  if (result !== "upcoming") {
    showStartButton = false;
  }
  // Block Round 2 start if Round 1 was failed
  if (normalizeCategoryForOrder(exam.examCategory) === 'round2') {
    const blockedRound2 = await hasRound1FailedOrDisqualified(studentId);
    if (blockedRound2) {
      showStartButton = false;
    }
  }

  const upcomingResult = result;
  const startButtonReason = showStartButton ? null : await computeStartButtonReason(
    exam.examCategory,
    Boolean(isOnlineExam),
    studentId,
    upcomingResult
  );

  // If the scheduled start window (first 15 minutes) has closed, show reason and mark as not-attempted.
  let finalStartButtonReason = startButtonReason;
  if (exam.examDate && examTime) {
    const timeRaw = String(examTime).trim();
    const hasAmPm = /\b(am|pm)\b/i.test(timeRaw);
    const hasSeconds = timeRaw.split(':').length === 3;
    const timeFormat = hasAmPm
      ? (hasSeconds ? 'YYYY-MM-DD hh:mm:ss A' : 'YYYY-MM-DD hh:mm A')
      : (hasSeconds ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD HH:mm');

    const scheduledStartIST = moment.tz(`${exam.examDate} ${timeRaw}`, timeFormat, 'Asia/Kolkata');
    const nowIST = moment().tz('Asia/Kolkata');
    if (scheduledStartIST.isValid()) {
      const windowStart = scheduledStartIST.clone();
      const windowEnd = scheduledStartIST.clone().add(15, 'minutes');
      const windowClosed = nowIST.isAfter(windowEnd);
      if (windowClosed) {
        const startStr = windowStart.format('hh:mm A');
        const endStr = windowEnd.format('hh:mm A');
        finalStartButtonReason = `Your login window was from ${startStr} to ${endStr}.\nYou did not start the exam within the allowed time.\nYou cannot appear for the exam now.`;
        showStartButton = false;
        if (status === 'upcoming') status = 'not-attempted';
        if (result === 'upcoming') result = 'not-attempted';
      }
    }
  }

  return {
    name: exam.title || "Exam",
    type: exam.examCategory || "mock",
    duration:exam.duration || 0,
    date: formattedDate,
    time: examTime,
    status,
    marks: 0,
    examTotalMarks: examTotalMarks, // Total marks calculated from questions
    totalQuestions: exam.totalQuestions || 0,
    correctAnswers: 0,
    incorrectAnswers: 0,
    percentage: 0,
    result,
    disqualificationReason: disqualificationReason,
    examid: exam.id,
    isOnlineExam: Boolean(isOnlineExam),
    showStartButton,
    startButtonReason: finalStartButtonReason,
    showAnswerkey: Boolean(exam && exam.showAnswerkey)
  };
};

// Returns real exam data for a student
const getUserExamData = {
  type: RealExamDataResponseType,
  args: {
    studentId: { type: new GraphQLNonNull(GraphQLInt) },
    examId: { type: GraphQLInt }, // Optional: if provided, get specific exam; else get all exams
  },
  async resolve(_, { studentId, examId }) {
    try {
      let packageId = null;
      let fetchAllExams = false;

      // Try to get student info
      const student = await User.findByPk(studentId);
      
      if (!student) {
        return {
          success: false,
          examId: examId || null,
          message: "Student not found",
          data: null,
          allExams: []
        };
      }

      // Derive class and country filters from student record
      const studentClassId = typeof student.class === 'number' ? student.class : null;
      const studentClassStr = studentClassId != null ? String(studentClassId) : (typeof student.class === 'string' ? student.class : null);
      const studentCountry = student.country || null;
      const studentIsOnlineExam = Boolean(student.isOnlineExam);
      const studentZoneId = student.zoneId != null ? Number(student.zoneId) : null;

      // Check if User model has packageId field
      if (student.packageId) {
        packageId = student.packageId;
      } 
      // If not, try to infer from any attempted exam
      else {
        const anyStudentExam = await StudentExam.findOne({
          where: { studentId },
          include: [{
            model: Exam,
            as: 'exam',
            attributes: ['packageId']
          }]
        });
        
        if (anyStudentExam && anyStudentExam.exam) {
          packageId = anyStudentExam.exam.packageId;
        } else {
          // No packageId found anywhere - fetch all published exams as fallback
          fetchAllExams = true;
        }
      }

      // Always fetch all exams for the student
      {
        // Get all attempted exams
        const studentExams = await StudentExam.findAll({
          where: { studentId },
          include: [{
            model: Exam,
            as: 'exam',
            attributes: [
              'id', 'title', 'examCategory', 'examDate', 
              'examTime', 'totalQuestions', 'totalMarks','duration','country','class','classId','zoneId','published','packageId','showAnswerkey'
            ]
          }],
          order: [['createdAt', 'DESC']]
        });

        // Filter attempted exams to only student's class/country and published
        const filteredStudentExams = studentExams.filter(se => {
          const ex = se.exam;
          if (!ex) return false; // guard against null exam
          const matchesCountry = studentCountry ? ex.country === studentCountry : true;
          const matchesClass = (studentClassStr ? ex.class === studentClassStr : true) || (studentClassId != null ? ex.classId === studentClassId : true);
          const matchesZone = (studentZoneId != null) ? ex.zoneId === studentZoneId : (ex.zoneId == null);
          return ex.published === true && matchesCountry && matchesClass && matchesZone;
        });

        // Get IDs of attempted exams (filtered)
        const attemptedExamIds = filteredStudentExams.map(se => se.examId);

        // Get all published exams for student's class/country (ignore packageId)
        let allPackageExams;
        const where = { published: true };
        if (studentCountry) where.country = studentCountry;
        if (studentClassStr || studentClassId != null) {
          where[Op.or] = [];
          if (studentClassStr) where[Op.or].push({ class: studentClassStr });
          if (studentClassId != null) where[Op.or].push({ classId: studentClassId });
        }
        if (studentZoneId != null) {
          where.zoneId = studentZoneId;
        } else {
          where.zoneId = { [Op.is]: null };
        }

        allPackageExams = await Exam.findAll({
          where,
          attributes: [
            'id', 'title', 'examCategory', 'examDate', 
            'examTime', 'totalQuestions', 'totalMarks','duration','country','class','classId','zoneId','published','packageId','showAnswerkey'
          ],
          order: [['examDate', 'DESC'], ['createdAt', 'DESC']]
        });

        // Filter upcoming exams (not attempted yet)
        const upcomingExams = allPackageExams.filter(exam => !attemptedExamIds.includes(exam.id));

        // Process attempted exams
        const attemptedExamsData = await Promise.all(
          filteredStudentExams.map(exam => processExamData(exam, studentIsOnlineExam))
        );

        // Process upcoming exams
        const upcomingExamsData = await Promise.all(
          upcomingExams.map(exam => processUpcomingExam(exam, studentIsOnlineExam, studentId))
        );

        // Combine all exams
        const allExamsData = [...attemptedExamsData, ...upcomingExamsData];
        // Preserve the primary (most recent) exam before sorting
        const primaryExamData = allExamsData[0];
        // Sort listing order: Mock1 → Mock2 → Mock3 → Round1 → Round2
        const sortedAllExams = [...allExamsData].sort(
          (a, b) => categoryRank(a.type) - categoryRank(b.type)
        );

        if (allExamsData.length === 0) {
          return {
            success: false,
            examId: examId || null,
            message: "No exams found for this student",
            data: null,
            allExams: []
          };
        }

        // If examId is provided, filter to return only that exam
        if (examId) {
          const specificExam = allExamsData.find(exam => exam.examid === examId);
          if (specificExam) {
            return {
              success: true,
              examId: examId,
              message: "Exam data retrieved successfully",
              data: specificExam,
              allExams: sortedAllExams
            };
          }

          // Fallback: fetch given examId directly to preserve existing flow
          const directExam = await Exam.findByPk(examId);
          if (directExam) {
            // If student has attempted this exam, return attempted data
            const attempted = await StudentExam.findOne({
              where: { studentId, examId },
              include: [{
                model: Exam,
                as: 'exam',
                attributes: ['id','title','examCategory','examDate','examTime','totalQuestions','totalMarks','duration','showAnswerkey']
              }]
            });
            const data = attempted ? await processExamData(attempted, studentIsOnlineExam) : await processUpcomingExam(directExam, studentIsOnlineExam, studentId);
            return {
              success: true,
              examId: examId,
              message: "Exam data retrieved successfully",
              data,
              allExams: sortedAllExams
            };
          }

          return {
            success: false,
            examId: examId,
            message: "No exam found with the given exam ID",
            data: null,
            allExams: []
          };
        }

        // Return all exams
        return {
          success: true,
          examId: null,
          message: `Retrieved ${allExamsData.length} exam(s) for the student (${attemptedExamsData.length} attempted, ${upcomingExamsData.length} upcoming)`,
          data: primaryExamData, // Most recent exam
          allExams: sortedAllExams
        };
      }
    } catch (error) {
      console.error('Error fetching exam data:', error);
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
