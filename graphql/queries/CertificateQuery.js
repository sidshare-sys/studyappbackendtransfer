const { GraphQLObjectType, GraphQLInt, GraphQLString, GraphQLBoolean, GraphQLFloat } = require('graphql');
const { User, School, StudentExam, Exam, DisqualifiedStudent } = require('../models');
const path = require('path');
const fs = require('fs');
const PDFDocument = require('pdfkit');

const RoundDetailsType = new GraphQLObjectType({
  name: 'RoundDetails',
  fields: () => ({
    attempted: { type: GraphQLBoolean },
    status: { type: GraphQLString },
    score: { type: GraphQLFloat },
    totalMarks: { type: GraphQLInt },
    percentage: { type: GraphQLFloat },
    isPassed: { type: GraphQLBoolean },
    isDisqualified: { type: GraphQLBoolean },
    examId: { type: GraphQLInt },
    certificateDeclareDate: { type: GraphQLString }
  })
});

const StudentCertificateDetailsType = new GraphQLObjectType({
  name: 'StudentCertificateDetails',
  fields: () => ({
    studentId: { type: GraphQLInt },
    studentName: { type: GraphQLString },
    studentClass: { type: GraphQLString },
    schoolName: { type: GraphQLString },
    round1: { type: RoundDetailsType },
    round2: { type: RoundDetailsType },
    certificateType: { type: GraphQLString },
    stage: { type: GraphQLInt }
  })
});

const StudentCertificateDetailsResponseType = new GraphQLObjectType({
  name: 'StudentCertificateDetailsResponse',
  fields: () => ({
    success: { type: GraphQLBoolean },
    code: { type: GraphQLString },
    message: { type: GraphQLString },
    data: { type: StudentCertificateDetailsType }
  })
});

const GenerateCertificateResponseType = new GraphQLObjectType({
  name: 'GenerateCertificateResponse',
  fields: () => ({
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    code: { type: GraphQLString },
    filePath: { type: GraphQLString },
    certificateType: { type: GraphQLString },
    stage: { type: GraphQLInt },
    percentageRound1: { type: GraphQLFloat },
    percentageRound2: { type: GraphQLFloat },
    studentId: { type: GraphQLInt },
    studentName: { type: GraphQLString },
    studentClass: { type: GraphQLString },
    schoolName: { type: GraphQLString },
    certificates: { 
      type: new (require('graphql').GraphQLList)(new GraphQLObjectType({
        name: 'CertificateFile',
        fields: () => ({
          filePath: { type: GraphQLString },
          certificateType: { type: GraphQLString },
          stage: { type: GraphQLInt }
        })
      }))
    }
  })
});

function toProperCase(s) {
  if (!s || typeof s !== 'string') return '';
  return s
    .split(' ')
    .filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

async function fetchRoundDetails(studentId, category) {
  const studentExam = await StudentExam.findOne({
    where: { studentId },
    include: [{ model: Exam, as: 'exam', attributes: ['id', 'examCategory', 'totalMarks', 'showCertificate', 'certificateDeclareDate'], where: { examCategory: category } }],
    order: [['createdAt', 'DESC']]
  });

  if (!studentExam || !studentExam.exam) {
    return {
      attempted: false,
      status: 'NOT_ATTEMPTED',
      score: 0,
      totalMarks: 0,
      percentage: 0,
      isPassed: false,
      isDisqualified: false,
      examId: null
    };
  }

  const totalMarks = Number(studentExam.exam.totalMarks || 0);
  const score = Number(studentExam.score || 0);
  const percentage = totalMarks > 0 ? (score / totalMarks) * 100 : 0;
  const isDisq = await DisqualifiedStudent.findOne({ where: { studentId, examId: studentExam.exam.id, isDisqualified: true } });
  const passThreshold = category === 'round-2' ? 80 : 60;
  const isPassed = percentage >= passThreshold && !isDisq;

  return {
    attempted: studentExam.status === 'COMPLETED',
    status: studentExam.status,
    score,
    totalMarks,
    percentage,
    isPassed,
    isDisqualified: !!isDisq,
    examId: studentExam.exam.id,
    showCertificate: !!studentExam.exam.showCertificate,
    certificateDeclareDate: studentExam.exam.certificateDeclareDate || null
  };
}

const getStudentCertificateDetails = {
  type: StudentCertificateDetailsResponseType,
  args: { studentId: { type: GraphQLInt } },
  resolve: async (_, { studentId }) => {
    if (!studentId) {
      return { success: false, code: 'INVALID_INPUT', message: 'studentId is required', data: null };
    }
    const user = await User.findByPk(studentId, { include: [{ model: School, as: 'school', attributes: ['name'] }] });
    if (!user) {
      return { success: false, code: 'NOT_FOUND', message: 'Student not found', data: null };
    }

    if (!user.isPaid) {
      return { success: false, code: 'NOT_PAID', message: 'Student has not completed payment', data: null };
    }

    const round1 = await fetchRoundDetails(studentId, 'round-1');
    let round2;

    let certificateType = 'PARTICIPATION';
    let stage = 1;
    let code = 'OK';
    let message = '';

    if (round1.attempted && round1.isPassed && !round1.isDisqualified) {
      round2 = await fetchRoundDetails(studentId, 'round-2');
      if (round2.isPassed) {
        certificateType = 'ACHIEVEMENT_STAGE_2';
        stage = 2;
        code = 'ACHIEVEMENT_STAGE_2';
        message = 'Passed Round 1 and Round 2';
      } else {
        certificateType = 'ACHIEVEMENT_STAGE_1';
        stage = 1;
        code = 'ACHIEVEMENT_STAGE_1';
        message = 'Passed Round 1; did not pass Round 2';
      }
    } else {
      round2 = undefined;
      certificateType = 'PARTICIPATION';
      stage = 1;
      if (!round1.attempted) {
        code = 'ROUND1_NOT_ATTEMPTED';
      } else if (round1.isDisqualified) {
        code = 'ROUND1_DISQUALIFIED';
      } else {
        code = 'ROUND1_FAILED';
      }
    }

    const r1Label = !round1.attempted
      ? 'Not Attempted'
      : round1.isDisqualified
      ? 'Disqualified'
      : round1.isPassed
      ? 'Passed'
      : 'Failed';

    const r1Pct = Number(round1.percentage || 0);
    const r2Label = round2
      ? (round2.isDisqualified ? 'Disqualified' : (round2.isPassed ? 'Passed' : (round2.attempted ? 'Failed' : 'Not Attempted')))
      : 'Hidden';
    const r2Pct = round2 ? Number(round2.percentage || 0) : null;

    if (certificateType === 'ACHIEVEMENT_STAGE_2') {
      message = `Round 1: ${r1Label} (${r1Pct}%). Round 2: ${r2Label} (${r2Pct}%). Certificates available: Achievement (Stage 1), Achievement (Stage 2).`;
    } else if (certificateType === 'ACHIEVEMENT_STAGE_1') {
      message = `Round 1: ${r1Label} (${r1Pct}%). Round 2: ${r2Label}${r2Pct !== null ? ` (${r2Pct}%)` : ''}. Certificates available: Achievement (Stage 1).`;
    } else {
      message = `Round 1: ${r1Label} (${r1Pct}%). Round 2: ${r2Label}. Certificates available: Participation.`;
    }

    const result = {
      studentId,
      studentName: toProperCase(user.fullname || ''),
      studentClass: user.class || '',
      schoolName: toProperCase(user.school ? user.school.name : ''),
      round1,
      certificateType,
      stage
    };

    if (round2) {
      result.round2 = round2;
    }

    return { success: true, code, message, data: result };
  }
};

const BRAND_BLUE = '#0b2d6e';
const STAGE_BLUE = '#0b2d6e';
async function generatePdfCertificate(templatePath, outPath, payload, opts = {}) {
  await fs.promises.mkdir(path.dirname(outPath), { recursive: true });
  const doc = new PDFDocument({ layout: 'landscape' });
  const stream = fs.createWriteStream(outPath);
  doc.pipe(stream);

  doc.image(templatePath, 0, 0, { width: doc.page.width, height: doc.page.height });

  const width = doc.page.width;
  const height = doc.page.height;
  const {
    color = BRAND_BLUE,
    overlayStageOnly = true,
    fonts = {
      nameFont: 'Times-Bold',
      nameSize: 40,
      gradeFont: 'Times-Roman',
      gradeSize: 20,
      stageFont: 'Times-Bold',
      stageSize: 22,
      dateFont: 'Times-Bold',
      dateSize: 16
    },
    letterSpacing = 0.3,
    stageXY = { xPct: 0.383, yPct: 0.520 },
    stageColor = STAGE_BLUE,
    dateXY = { xPct: 0.19, yPct: 0.80 },
    dateColor = BRAND_BLUE
  } = opts;

  if (!overlayStageOnly) {
    if (payload.name) {
      doc.font(fonts.nameFont).fillColor(color).fontSize(fonts.nameSize);
      doc.text(payload.name, 0, Math.round(height * 0.382), { width, align: 'center', characterSpacing: letterSpacing });
    }
    const gradeSchool = `Of GRADE ${payload.grade}${payload.school ? `, ${payload.school}` : ''}`;
    doc.font(fonts.gradeFont).fillColor(color).fontSize(fonts.gradeSize);
    doc.text(gradeSchool, 0, Math.round(height * 0.452), { width, align: 'center', characterSpacing: letterSpacing });
  }

  if (payload.stage != null) {
    const stageX = Math.round(width * stageXY.xPct);
    const stageY = Math.round(height * stageXY.yPct);
    doc.font(fonts.stageFont).fillColor(stageColor || color).fontSize(fonts.stageSize);
    doc.text(String(payload.stage), stageX, stageY);
  }

  if (payload.dateStr) {
    const dateX = Math.round(width * dateXY.xPct);
    const dateY = Math.round(height * dateXY.yPct);
    doc.font(fonts.dateFont).fillColor(dateColor).fontSize(fonts.dateSize);
    doc.text(String(payload.dateStr), dateX, dateY);
  }

  doc.end();
  await new Promise((res, rej) => {
    stream.on('finish', res);
    stream.on('error', rej);
  });
  return outPath;
}

const generateStudentCertificate = {
  type: GenerateCertificateResponseType,
  args: { studentId: { type: GraphQLInt } },
  resolve: async (_, { studentId }) => {
    if (!studentId) throw new Error('studentId is required');
    const user = await User.findByPk(studentId, { include: [{ model: School, as: 'school', attributes: ['name'] }] });
    if (!user) return { success: false, message: 'Student not found', code: 'NOT_FOUND' };
    if (!user.isPaid) return { success: false, message: 'Student not paid', code: 'NOT_PAID' };

    const r1 = await fetchRoundDetails(studentId, 'round-1');
    const r2 = await fetchRoundDetails(studentId, 'round-2');

    const certAllowed = (r1.examId && r1.showCertificate) || (r2.examId && r2.showCertificate);
    if (!certAllowed) {
      return {
        success: false,
        message: 'your certificate are not declared by admin yet',
        code: 'CERTIFICATE_DISABLED',
        filePath: '',
        certificateType: '',
        stage: null,
        percentageRound1: r1.percentage,
        percentageRound2: r2.percentage,
        studentId,
        studentName: toProperCase(user.fullname || ''),
        studentClass: user.class || '',
        schoolName: toProperCase(user.school ? user.school.name : ''),
        certificates: []
      };
    }

    const generated = [];
    let certificateType = 'PARTICIPATION';
    let stage = 1;

    const assetsDir = path.join(__dirname, '..', '..', 'assets');
    const templateDir = path.join(assetsDir, 'certificate');
    const achievementTemplate = path.join(templateDir, 'stage1and2cleared.png');
    const participationTemplate = path.join(templateDir, 'participating.png');
    const participation2Template = path.join(templateDir, 'participating_2.png');

    const outDir = path.join(assetsDir, 'certificate', 'generated');
    const timestamp = Date.now();

    try {
      const studentName = toProperCase(user.fullname || '');
      const schoolName = toProperCase(user.school ? user.school.name : '');
      const grade = user.class || '';

      if (r1.isPassed) {
        const outName1 = `${studentId}-${timestamp}-ACHIEVEMENT_STAGE_1.pdf`;
        const outAbs1 = path.join(outDir, outName1);
        await generatePdfCertificate(
          achievementTemplate,
          outAbs1,
          { name: studentName, grade, school: schoolName, stage: 1, dateStr: r1.certificateDeclareDate },
          { overlayStageOnly: false, stageXY: { xPct: 0.383, yPct: 0.523 }, stageColor: STAGE_BLUE, dateXY: { xPct: 0.22, yPct: 0.84 } }
        );
        generated.push({ filePath: `/assets/certificate/generated/${outName1}`, certificateType: 'ACHIEVEMENT_STAGE_1', stage: 1 });
        certificateType = 'ACHIEVEMENT_STAGE_1';
        stage = 1;
      }

      if (r1.isPassed && r2.isPassed) {
        const outName2 = `${studentId}-${timestamp}-ACHIEVEMENT_STAGE_2.pdf`;
        const outAbs2 = path.join(outDir, outName2);
        await generatePdfCertificate(
          achievementTemplate,
          outAbs2,
          { name: studentName, grade, school: schoolName, stage: 2, dateStr: r2.certificateDeclareDate || r1.certificateDeclareDate },
          { overlayStageOnly: false, stageXY: { xPct: 0.383, yPct: 0.523 }, stageColor: STAGE_BLUE, dateXY: { xPct: 0.22, yPct: 0.84 } }
        );
        generated.push({ filePath: `/assets/certificate/generated/${outName2}`, certificateType: 'ACHIEVEMENT_STAGE_2', stage: 2 });
        certificateType = 'ACHIEVEMENT_STAGE_2';
        stage = 2;
      }

      // If passed round 1 but didn't pass round 2 (attempted round 2)
      if (r1.isPassed && r2.attempted && !r2.isPassed) {
        const outNameP2 = `${studentId}-${timestamp}-PARTICIPATION_ROUND_2.pdf`;
        const outAbsP2 = path.join(outDir, outNameP2);
        await generatePdfCertificate(
          participation2Template,
          outAbsP2,
          { name: studentName, grade, school: schoolName, stage: null, dateStr: r2.certificateDeclareDate || r1.certificateDeclareDate },
          { overlayStageOnly: false, dateXY: { xPct: 0.22, yPct: 0.84 } }
        );
        generated.push({ filePath: `/assets/certificate/generated/${outNameP2}`, certificateType: 'PARTICIPATION_ROUND_2', stage: 2 });
        certificateType = 'PARTICIPATION_ROUND_2';
        stage = 2;
      }

      if (!r1.isPassed) {
        const outNameP = `${studentId}-${timestamp}-PARTICIPATION.pdf`;
        const outAbsP = path.join(outDir, outNameP);
        await generatePdfCertificate(
          participationTemplate,
          outAbsP,
          { name: studentName, grade, school: schoolName, stage: null, dateStr: r1.certificateDeclareDate },
          { overlayStageOnly: false, dateXY: { xPct: 0.22, yPct: 0.84 } }
        );
        generated.push({ filePath: `/assets/certificate/generated/${outNameP}`, certificateType: 'PARTICIPATION', stage: 1 });
        certificateType = 'PARTICIPATION';
        stage = 1;
      }

      const primary = generated[generated.length - 1] || null;
      return {
        success: true,
        message: generated.length > 1 ? 'Certificates generated' : 'Certificate generated',
        code: certificateType,
        filePath: primary ? primary.filePath : '',
        certificateType: primary ? primary.certificateType : '',
        stage: primary ? primary.stage : null,
        percentageRound1: r1.percentage,
        percentageRound2: r2.percentage,
        studentId,
        studentName,
        studentClass: grade,
        schoolName: schoolName,
        certificates: generated
      };
    } catch (e) {
      return { success: false, message: e.message, code: 'ERROR' };
    }
  }
};

module.exports = { getStudentCertificateDetails, generateStudentCertificate };
