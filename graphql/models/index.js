const Sequelize = require("sequelize");
const sequelize = require("../../config/conection");

const Payment = require("./Payment")(sequelize, Sequelize.DataTypes);
const Admin = require("./Admin")(sequelize, Sequelize.DataTypes);
const Country = require("./Country")(sequelize, Sequelize.DataTypes);
const User = require("./User")(sequelize, Sequelize.DataTypes);
const ExamPackage = require("./ExamPackage")(sequelize, Sequelize.DataTypes);
const ExamPackageCountry=require("./ExamPackageCountry")(sequelize, Sequelize.DataTypes);
const Subject = require("./Subject")(sequelize, Sequelize.DataTypes);
const MainTopic = require("./MainTopic")(sequelize, Sequelize.DataTypes);
const SubTopic = require("./SubTopic")(sequelize, Sequelize.DataTypes);
const Exam=require('./exam')(sequelize, Sequelize.DataTypes);
const Question=require('./question')(sequelize, Sequelize.DataTypes);
const StudentAnswer=require('./studentAnswer')(sequelize, Sequelize.DataTypes);
const StudentExam=require('./studentExam')(sequelize, Sequelize.DataTypes);
const StudentExamQuestions=require('./StudentExamQuestions')(sequelize, Sequelize.DataTypes);
const AdminExam=require('./AdminExam')(sequelize, Sequelize.DataTypes);
const AdminAnswer=require('./AdminAnswer')(sequelize, Sequelize.DataTypes);
const EmailTracking=require('./EmailTracking')(sequelize, Sequelize.DataTypes);
const StudentEmailStatus=require('./StudentEmailStatus')(sequelize, Sequelize.DataTypes);
const DisqualifiedStudent=require('./DisqualifiedStudent')(sequelize, Sequelize.DataTypes);
const Timezone=require('./Timezone')(sequelize, Sequelize.DataTypes);
const CaseStudyParagraph=require('./CaseStudyParagraph')(sequelize, Sequelize.DataTypes);
const Zone=require('./Zone')(sequelize, Sequelize.DataTypes);
const School=require('./School')(sequelize, Sequelize.DataTypes);
const CountryAdminData=require('./CountryAdminData')(sequelize, Sequelize.DataTypes);
const FeeReceipt=require('./FeeReceipt')(sequelize, Sequelize.DataTypes);
const CountryClassLevel=require('./CountryClassLevel')(sequelize, Sequelize.DataTypes);
const UserFCMToken=require('./UserFCMToken')(sequelize, Sequelize.DataTypes);

// Inbox models
const InboxMessage=require('./InboxMessage')(sequelize, Sequelize.DataTypes);
const InboxMessageRecipient=require('./InboxMessageRecipient')(sequelize, Sequelize.DataTypes);

// Chat models
const PresetQuestion = require('./PresetQuestion')(sequelize, Sequelize.DataTypes);
const Conversation = require('./Conversation')(sequelize, Sequelize.DataTypes);
const Message = require('./Message')(sequelize, Sequelize.DataTypes); 
const Referral=require('./Referrals')(sequelize, Sequelize.DataTypes); 
const db = {
  Payment,
  Admin,
  Country,
  User,
  sequelize,
  Sequelize,
  ExamPackage,
  ExamPackageCountry,
  Subject,
  MainTopic,
  SubTopic,
  Exam,
  Question,
  StudentAnswer,
  StudentExam,
  StudentExamQuestions,
  AdminExam,
  AdminAnswer,
  EmailTracking,
  StudentEmailStatus,
  DisqualifiedStudent,
  Timezone,
  CaseStudyParagraph,
  Zone,
  School,
  CountryAdminData,
  FeeReceipt,
  CountryClassLevel,
  UserFCMToken,
  
  // Inbox models
  InboxMessage,
  InboxMessageRecipient,
  
  // Chat models
  PresetQuestion,
  Conversation,
  Message,
  Referral
};


Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

module.exports = db;
