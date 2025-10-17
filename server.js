// const {
//   ApolloServerPluginLandingPageLocalDefault,
//   ApolloServerPluginLandingPageDisabled,
// } = require("apollo-server-core");
// require("dotenv").config();
// const { ApolloServer } = require("apollo-server-express");
// const express = require("express");
// const schema = require("./graphql/schema");
// const cors = require("cors");
// require("./graphql/models");

// const supportMailer = require("./mailer/supportMailer");
// const contactMailer = require("./mailer/contactMailer");
// const globalIQMailer = require("./mailer/globalIQMailer");
// const path = require("path");
// const fs = require("fs");
// const multer = require("multer");

// async function startServer() {
//   const app = express();

//   // Configure CORS with explicit settings
//   app.use(
//     cors({
//       origin: [
//         "http://localhost:3000",
//         "http://localhost:5173",
//         "http://localhost:5174",
//         "https://admin.twilightfinland.eu",
//         "https://adminpanel.twilightfinland.eu",
//         "https://exam.twilightfinland.eu",
//         "https://api.twilightfinland.eu",
//       ],
//       methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
//       allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
//       credentials: true,
//     })
//   );

//   app.use("/assets", express.static("assets"));

//   // Serve PDF materials from the materials directory with enhanced headers for React Native compatibility
//   app.use('/materials', (req, res, next) => {
//     // Set CORS headers for PDF files
//     res.header('Access-Control-Allow-Origin', '*');
//     res.header('Access-Control-Allow-Methods', 'GET');
//     res.header('Access-Control-Allow-Headers', 'Content-Type');
    
//     // Set Content-Type for PDF files
//     if (req.url.toLowerCase().endsWith('.pdf')) {
//       res.setHeader('Content-Type', 'application/pdf');
//     }
    
//     next();
//   }, express.static(path.join(__dirname, "assets/materials")));

//   // API endpoint to get materials structure for a specific class
//   app.get("/api/materials/:class", (req, res) => {
//     const classNumber = req.params.class;
//     const materialsPath = path.join(__dirname, "assets/materials");

//     try {
//       // Check if class directory exists
//       const classPath = path.join(materialsPath, `Class - ${classNumber}`);
//       if (!fs.existsSync(classPath)) {
//         return res.status(404).json({ error: "Class materials not found" });
//       }

//       const materials = [];
//       const items = fs.readdirSync(classPath);

//       items.forEach((item) => {
//         const itemPath = path.join(classPath, item);
//         const stat = fs.statSync(itemPath);

//         if (stat.isDirectory()) {
//           // It's a topic directory
//           const topicFiles = fs
//             .readdirSync(itemPath)
//             .filter((file) => file.toLowerCase().endsWith(".pdf"))
//             .map((file) => ({
//               name: file.replace(".pdf", ""),
//               filename: file,
//               url: `/materials/Class - ${classNumber}/${item}/${file}`,
//             }));

//           if (topicFiles.length > 0) {
//             materials.push({
//               topic: item,
//               files: topicFiles,
//             });
//           }
//         } else if (item.toLowerCase().endsWith(".pdf")) {
//           // It's a direct PDF file
//           materials.push({
//             topic: "General",
//             files: [
//               {
//                 name: item.replace(".pdf", ""),
//                 filename: item,
//                 url: `/materials/Class - ${classNumber}/${item}`,
//               },
//             ],
//           });
//         }
//       });

//       res.json({ class: classNumber, materials });
//     } catch (error) {
//       console.error("Error reading materials:", error);
//       res.status(500).json({ error: "Failed to read materials" });
//     }
//   });

//   // API endpoint to get index materials
//   app.get("/api/index/:class", (req, res) => {
//     const classNumber = req.params.class;
//     const indexPath = path.join(__dirname, "assets/materials/Index");

//     try {
//       const indexFiles = fs
//         .readdirSync(indexPath)
//         .filter((file) =>
//           file.toLowerCase().includes(`grade - ${classNumber}.pdf`)
//         )
//         .map((file) => ({
//           name: file.replace(".pdf", ""),
//           filename: file,
//           url: `/materials/Index/${file}`,
//         }));

//       res.json({ class: classNumber, indexFiles });
//     } catch (error) {
//       console.error("Error reading index materials:", error);
//       res.status(500).json({ error: "Failed to read index materials" });
//     }
//   });

//   app.get("/test", (req, res) => {
//     res.json({ message: "Test Working" });
//   });

//   app.get("/appfunction", (req, res) => {
//     res.status(200).json({ isIOSNew: false });
//   });

//   // Configure multer for file uploads
//   const storage = multer.diskStorage({
//     destination: function (req, file, cb) {
//       // Destination will be set dynamically in each route
//       cb(null, req.uploadPath);
//     },
//     filename: function (req, file, cb) {
//       // Keep original filename or use custom name from request
//       const filename = req.customFilename || file.originalname;
//       cb(null, filename);
//     }
//   });

//   const upload = multer({
//     storage: storage,
//     fileFilter: (req, file, cb) => {
//       // Only allow PDF files
//       if (file.mimetype === 'application/pdf') {
//         cb(null, true);
//       } else {
//         cb(new Error('Only PDF files are allowed!'), false);
//       }
//     },
//     limits: {
//       fileSize: 50 * 1024 * 1024 // 50MB limit
//     }
//   });

//   // ==================== MATERIALS MANAGEMENT APIs ====================

//   // Get all classes (directories in materials folder)
//   app.get("/api/admin/materials/classes", (req, res) => {
//     try {
//       const materialsPath = path.join(__dirname, "assets/materials");
//       const items = fs.readdirSync(materialsPath);
      
//       const classes = items
//         .filter(item => {
//           const itemPath = path.join(materialsPath, item);
//           return fs.statSync(itemPath).isDirectory() && item.startsWith('Class - ');
//         })
//         .map(item => {
//           const classNumber = item.replace('Class - ', '');
//           return {
//             name: item,
//             classNumber: classNumber,
//             path: item
//           };
//         })
//         .sort((a, b) => parseInt(a.classNumber) - parseInt(b.classNumber));

//       res.json({ classes });
//     } catch (error) {
//       console.error("Error reading classes:", error);
//       res.status(500).json({ error: "Failed to read classes" });
//     }
//   });

//   // Get topics for a specific class
//   app.get("/api/admin/materials/:class/topics", (req, res) => {
//     const classNumber = req.params.class;
//     const classPath = path.join(__dirname, "assets/materials", `Class - ${classNumber}`);

//     try {
//       if (!fs.existsSync(classPath)) {
//         return res.status(404).json({ error: "Class not found" });
//       }

//       const items = fs.readdirSync(classPath);
//       const topics = items
//         .filter(item => {
//           const itemPath = path.join(classPath, item);
//           return fs.statSync(itemPath).isDirectory();
//         })
//         .map(item => ({
//           name: item,
//           path: item,
//           fileCount: fs.readdirSync(path.join(classPath, item))
//             .filter(file => file.toLowerCase().endsWith('.pdf')).length
//         }));

//       res.json({ class: classNumber, topics });
//     } catch (error) {
//       console.error("Error reading topics:", error);
//       res.status(500).json({ error: "Failed to read topics" });
//     }
//   });

//   // Create new topic directory
//   app.post("/api/admin/materials/:class/topics", express.json(), (req, res) => {
//     const classNumber = req.params.class;
//     const { topicName } = req.body;

//     if (!topicName) {
//       return res.status(400).json({ error: "Topic name is required" });
//     }

//     const classPath = path.join(__dirname, "assets/materials", `Class - ${classNumber}`);
//     const topicPath = path.join(classPath, topicName);

//     try {
//       if (!fs.existsSync(classPath)) {
//         return res.status(404).json({ error: "Class not found" });
//       }

//       if (fs.existsSync(topicPath)) {
//         return res.status(400).json({ error: "Topic already exists" });
//       }

//       fs.mkdirSync(topicPath, { recursive: true });
//       res.json({ message: "Topic created successfully", topic: topicName });
//     } catch (error) {
//       console.error("Error creating topic:", error);
//       res.status(500).json({ error: "Failed to create topic" });
//     }
//   });

//   // Rename topic directory
//   app.put("/api/admin/materials/:class/topics/:topic", express.json(), (req, res) => {
//     const classNumber = req.params.class;
//     const oldTopicName = req.params.topic;
//     const { newTopicName } = req.body;

//     if (!newTopicName) {
//       return res.status(400).json({ error: "New topic name is required" });
//     }

//     const classPath = path.join(__dirname, "assets/materials", `Class - ${classNumber}`);
//     const oldTopicPath = path.join(classPath, oldTopicName);
//     const newTopicPath = path.join(classPath, newTopicName);

//     try {
//       if (!fs.existsSync(oldTopicPath)) {
//         return res.status(404).json({ error: "Topic not found" });
//       }

//       if (fs.existsSync(newTopicPath)) {
//         return res.status(400).json({ error: "New topic name already exists" });
//       }

//       fs.renameSync(oldTopicPath, newTopicPath);
//       res.json({ message: "Topic renamed successfully", oldName: oldTopicName, newName: newTopicName });
//     } catch (error) {
//       console.error("Error renaming topic:", error);
//       res.status(500).json({ error: "Failed to rename topic" });
//     }
//   });

//   // Delete topic directory
//   app.delete("/api/admin/materials/:class/topics/:topic", (req, res) => {
//     const classNumber = req.params.class;
//     const topicName = req.params.topic;
//     const classPath = path.join(__dirname, "assets/materials", `Class - ${classNumber}`);
//     const topicPath = path.join(classPath, topicName);

//     try {
//       if (!fs.existsSync(topicPath)) {
//         return res.status(404).json({ error: "Topic not found" });
//       }

//       // Remove directory and all its contents
//       fs.rmSync(topicPath, { recursive: true, force: true });
//       res.json({ message: "Topic deleted successfully", topic: topicName });
//     } catch (error) {
//       console.error("Error deleting topic:", error);
//       res.status(500).json({ error: "Failed to delete topic" });
//     }
//   });

//   // Upload PDF to specific topic
//   app.post("/api/admin/materials/:class/topics/:topic/upload", (req, res) => {
//     const classNumber = req.params.class;
//     const topicName = req.params.topic;
//     const topicPath = path.join(__dirname, "assets/materials", `Class - ${classNumber}`, topicName);

//     // Check if topic exists
//     if (!fs.existsSync(topicPath)) {
//       return res.status(404).json({ error: "Topic not found" });
//     }

//     // Set upload path for multer
//     req.uploadPath = topicPath;

//     upload.single('pdf')(req, res, (err) => {
//       if (err) {
//         console.error("Upload error:", err);
//         return res.status(400).json({ error: err.message });
//       }

//       if (!req.file) {
//         return res.status(400).json({ error: "No file uploaded" });
//       }

//       res.json({
//         message: "File uploaded successfully",
//         file: {
//           name: req.file.filename,
//           originalName: req.file.originalname,
//           size: req.file.size,
//           url: `/materials/Class - ${classNumber}/${topicName}/${req.file.filename}`
//         }
//       });
//     });
//   });

//   // Get files in a specific topic
//   app.get("/api/admin/materials/:class/topics/:topic/files", (req, res) => {
//     const classNumber = req.params.class;
//     const topicName = req.params.topic;
//     const topicPath = path.join(__dirname, "assets/materials", `Class - ${classNumber}`, topicName);

//     try {
//       if (!fs.existsSync(topicPath)) {
//         return res.status(404).json({ error: "Topic not found" });
//       }

//       const files = fs.readdirSync(topicPath)
//         .filter(file => file.toLowerCase().endsWith('.pdf'))
//         .map(file => {
//           const filePath = path.join(topicPath, file);
//           const stats = fs.statSync(filePath);
//           return {
//             name: file.replace('.pdf', ''),
//             filename: file,
//             size: stats.size,
//             url: `/materials/Class - ${classNumber}/${topicName}/${file}`,
//             createdAt: stats.birthtime,
//             modifiedAt: stats.mtime
//           };
//         });

//       res.json({ class: classNumber, topic: topicName, files });
//     } catch (error) {
//       console.error("Error reading files:", error);
//       res.status(500).json({ error: "Failed to read files" });
//     }
//   });

//   // Delete specific file from topic
//   app.delete("/api/admin/materials/:class/topics/:topic/files/:filename", (req, res) => {
//     const classNumber = req.params.class;
//     const topicName = req.params.topic;
//     const filename = req.params.filename;
//     const filePath = path.join(__dirname, "assets/materials", `Class - ${classNumber}`, topicName, filename);

//     try {
//       if (!fs.existsSync(filePath)) {
//         return res.status(404).json({ error: "File not found" });
//       }

//       fs.unlinkSync(filePath);
//       res.json({ message: "File deleted successfully", filename });
//     } catch (error) {
//       console.error("Error deleting file:", error);
//       res.status(500).json({ error: "Failed to delete file" });
//     }
//   });

//   // ==================== INDEX MANAGEMENT APIs ====================

//   // Get all index files
//   app.get("/api/admin/index/files", (req, res) => {
//     try {
//       const indexPath = path.join(__dirname, "assets/materials/Index");
      
//       if (!fs.existsSync(indexPath)) {
//         fs.mkdirSync(indexPath, { recursive: true });
//       }

//       const files = fs.readdirSync(indexPath)
//         .filter(file => file.toLowerCase().endsWith('.pdf'))
//         .map(file => {
//           const filePath = path.join(indexPath, file);
//           const stats = fs.statSync(filePath);
//           return {
//             name: file.replace('.pdf', ''),
//             filename: file,
//             size: stats.size,
//             url: `/materials/Index/${file}`,
//             createdAt: stats.birthtime,
//             modifiedAt: stats.mtime
//           };
//         })
//         .sort((a, b) => a.filename.localeCompare(b.filename));

//       res.json({ files });
//     } catch (error) {
//       console.error("Error reading index files:", error);
//       res.status(500).json({ error: "Failed to read index files" });
//     }
//   });

//   // Upload index file
//   app.post("/api/admin/index/upload", (req, res) => {
//     const indexPath = path.join(__dirname, "assets/materials/Index");

//     // Ensure Index directory exists
//     if (!fs.existsSync(indexPath)) {
//       fs.mkdirSync(indexPath, { recursive: true });
//     }

//     // Set upload path for multer
//     req.uploadPath = indexPath;

//     upload.single('pdf')(req, res, (err) => {
//       if (err) {
//         console.error("Upload error:", err);
//         return res.status(400).json({ error: err.message });
//       }

//       if (!req.file) {
//         return res.status(400).json({ error: "No file uploaded" });
//       }

//       res.json({
//         message: "Index file uploaded successfully",
//         file: {
//           name: req.file.filename,
//           originalName: req.file.originalname,
//           size: req.file.size,
//           url: `/materials/Index/${req.file.filename}`
//         }
//       });
//     });
//   });

//   // Delete index file
//   app.delete("/api/admin/index/files/:filename", (req, res) => {
//     const filename = req.params.filename;
//     const filePath = path.join(__dirname, "assets/materials/Index", filename);

//     try {
//       if (!fs.existsSync(filePath)) {
//         return res.status(404).json({ error: "File not found" });
//       }

//       fs.unlinkSync(filePath);
//       res.json({ message: "Index file deleted successfully", filename });
//     } catch (error) {
//       console.error("Error deleting index file:", error);
//       res.status(500).json({ error: "Failed to delete index file" });
//     }
//   });

//   const bodyParser = require("body-parser");
//   app.use(
//     "/support",
//     // ✅ MODIFY THESE LINES - Increase body parser limits
//     bodyParser.json({ limit: "20mb" }),
//     bodyParser.urlencoded({ limit: "20mb", extended: true }),
//     supportMailer
//   );

//   app.use(
//     "/contact",
//     bodyParser.json({ limit: "20mb" }),
//     bodyParser.urlencoded({ limit: "20mb", extended: true }),
//     contactMailer
//   );

//   app.use(
//     "/global-iq",
//     // Set longer timeout for bulk email operations
//     (req, res, next) => {
//       req.setTimeout(300000); // 5 minutes
//       res.setTimeout(300000); // 5 minutes
//       next();
//     },
//     bodyParser.json({ limit: "20mb" }),
//     bodyParser.urlencoded({ limit: "20mb", extended: true }),
//     globalIQMailer
//   );

//   const isProd = process.env.NODE_ENV === "production";

//   const server = new ApolloServer({
//     schema,
//     // ❌ Disable introspection + landing page in production
//     introspection: !isProd,
//     plugins: [
//       isProd
//         ? ApolloServerPluginLandingPageDisabled()
//         : ApolloServerPluginLandingPageLocalDefault({ embed: true }),
//     ],
//     context: ({ req }) => {
//       // Get token from Authorization header
//       const token = req.headers.authorization?.replace('Bearer ', '');
      
//       if (token) {
//         try {
//           const { verifyAdminToken } = require("./utils/auth");
//           const user = verifyAdminToken(token);
//           return { user };
//         } catch (error) {
//           // Token is invalid, but don't throw error here
//           // Let individual resolvers handle authentication
//           return { user: null };
//         }
//       }
      
//       return { user: null };
//     },
//   });

//   await server.start();
//   server.applyMiddleware({
//     app,
//     path: "/graphql",
//     bodyParserConfig: {
//       limit: "60mb",
//     },
//   });

//   const PORT = process.env.PORT || 4001;
//   const server_instance = app.listen(PORT, () => {
//     console.log(`Server ready at http://localhost:${PORT}/graphql`);
//   });
  
//   // Set timeout for long-running requests (5 minutes for bulk operations)
//   server_instance.timeout = 300000; // 5 minutes in milliseconds
// }

// startServer();

const {
  ApolloServerPluginLandingPageLocalDefault,
  ApolloServerPluginLandingPageDisabled,
} = require("apollo-server-core");
require("dotenv").config();
const { ApolloServer } = require("apollo-server-express");
const express = require("express");
const schema = require("./graphql/schema");
const cors = require("cors");
require("./graphql/models");

const supportMailer = require("./mailer/supportMailer");
const contactMailer = require("./mailer/contactMailer");
const globalIQMailer = require("./mailer/globalIQMailer");
const path = require("path");
const fs = require("fs");
const multer = require("multer");

async function startServer() {
  const app = express();

  // Configure CORS with explicit settings
  app.use(
    cors({
      origin: [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:5174",
        "https://admin.twilightfinland.eu",
        "https://adminpanel.twilightfinland.eu",
        "https://exam.twilightfinland.eu",
        "https://api.twilightfinland.eu",
      ],
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
      credentials: true,
    })
  );

  app.use("/assets", express.static("assets"));

  // Serve PDF materials from the materials directory with enhanced headers for React Native compatibility
  app.use('/materials', (req, res, next) => {
    // Set CORS headers for PDF files
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    
    // Set Content-Type for PDF files
    if (req.url.toLowerCase().endsWith('.pdf')) {
      res.setHeader('Content-Type', 'application/pdf');
    }
    
    next();
  }, express.static(path.join(__dirname, "assets/materials")));

  // API endpoint to get materials structure for a specific class
  app.get("/api/materials/:class", (req, res) => {
    const classNumber = req.params.class;
    const materialsPath = path.join(__dirname, "assets/materials");

    try {
      // Check if class directory exists
      const classPath = path.join(materialsPath, `Class - ${classNumber}`);
      if (!fs.existsSync(classPath)) {
        return res.status(404).json({ error: "Class materials not found" });
      }

      const materials = [];
      const items = fs.readdirSync(classPath);

      items.forEach((item) => {
        const itemPath = path.join(classPath, item);
        const stat = fs.statSync(itemPath);

        if (stat.isDirectory()) {
          // It's a topic directory
          const topicFiles = fs
            .readdirSync(itemPath)
            .filter((file) => file.toLowerCase().endsWith(".pdf"))
            .map((file) => ({
              name: file.replace(".pdf", ""),
              filename: file,
              url: `/materials/Class - ${classNumber}/${encodeURIComponent(item)}/${encodeURIComponent(file)}`,
            }));

          if (topicFiles.length > 0) {
            materials.push({
              topic: item,
              files: topicFiles,
            });
          }
        } else if (item.toLowerCase().endsWith(".pdf")) {
          // It's a direct PDF file
          materials.push({
            topic: "General",
            files: [
              {
                name: item.replace(".pdf", ""),
                filename: item,
                url: `/materials/Class - ${classNumber}/${encodeURIComponent(item)}`,
              },
            ],
          });
        }
      });

      res.json({ class: classNumber, materials });
    } catch (error) {
      console.error("Error reading materials:", error);
      res.status(500).json({ error: "Failed to read materials" });
    }
  });

  // API endpoint to get index materials
  app.get("/api/index/:class", (req, res) => {
    const classNumber = req.params.class;
    const indexPath = path.join(__dirname, "assets/materials/Index");

    try {
      const indexFiles = fs
        .readdirSync(indexPath)
        .filter((file) =>
          file.toLowerCase().includes(`grade - ${classNumber}.pdf`)
        )
        .map((file) => ({
          name: file.replace(".pdf", ""),
          filename: file,
          url: `/materials/Index/${encodeURIComponent(file)}`,
        }));

      res.json({ class: classNumber, indexFiles });
    } catch (error) {
      console.error("Error reading index materials:", error);
      res.status(500).json({ error: "Failed to read index materials" });
    }
  });

  app.get("/test", (req, res) => {
    res.json({ message: "Test Working" });
  });

  app.get("/appfunction", (req, res) => {
    res.status(200).json({ isIOSNew: false });
  });

  // Configure multer for file uploads
  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      // Destination will be set dynamically in each route
      cb(null, req.uploadPath);
    },
    filename: function (req, file, cb) {
      // Keep original filename or use custom name from request
      const filename = req.customFilename || file.originalname;
      cb(null, filename);
    }
  });

  const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
      // Only allow PDF files
      if (file.mimetype === 'application/pdf') {
        cb(null, true);
      } else {
        cb(new Error('Only PDF files are allowed!'), false);
      }
    },
    limits: {
      fileSize: 50 * 1024 * 1024 // 50MB limit
    }
  });

  // ==================== MATERIALS MANAGEMENT APIs ====================

  // Get all classes (directories in materials folder)
  app.get("/api/admin/materials/classes", (req, res) => {
    try {
      const materialsPath = path.join(__dirname, "assets/materials");
      const items = fs.readdirSync(materialsPath);
      
      const classes = items
        .filter(item => {
          const itemPath = path.join(materialsPath, item);
          return fs.statSync(itemPath).isDirectory() && item.startsWith('Class - ');
        })
        .map(item => {
          const classNumber = item.replace('Class - ', '');
          return {
            name: item,
            classNumber: classNumber,
            path: item
          };
        })
        .sort((a, b) => parseInt(a.classNumber) - parseInt(b.classNumber));

      res.json({ classes });
    } catch (error) {
      console.error("Error reading classes:", error);
      res.status(500).json({ error: "Failed to read classes" });
    }
  });

  // Get topics for a specific class
  app.get("/api/admin/materials/:class/topics", (req, res) => {
    const classNumber = req.params.class;
    const classPath = path.join(__dirname, "assets/materials", `Class - ${classNumber}`);

    try {
      if (!fs.existsSync(classPath)) {
        return res.status(404).json({ error: "Class not found" });
      }

      const items = fs.readdirSync(classPath);
      const topics = items
        .filter(item => {
          const itemPath = path.join(classPath, item);
          return fs.statSync(itemPath).isDirectory();
        })
        .map(item => ({
          name: item,
          path: item,
          fileCount: fs.readdirSync(path.join(classPath, item))
            .filter(file => file.toLowerCase().endsWith('.pdf')).length
        }));

      res.json({ class: classNumber, topics });
    } catch (error) {
      console.error("Error reading topics:", error);
      res.status(500).json({ error: "Failed to read topics" });
    }
  });

  // Create new topic directory
  app.post("/api/admin/materials/:class/topics", express.json(), (req, res) => {
    const classNumber = req.params.class;
    const { topicName } = req.body;

    if (!topicName) {
      return res.status(400).json({ error: "Topic name is required" });
    }

    const classPath = path.join(__dirname, "assets/materials", `Class - ${classNumber}`);
    const topicPath = path.join(classPath, topicName);

    try {
      if (!fs.existsSync(classPath)) {
        return res.status(404).json({ error: "Class not found" });
      }

      if (fs.existsSync(topicPath)) {
        return res.status(400).json({ error: "Topic already exists" });
      }

      fs.mkdirSync(topicPath, { recursive: true });
      res.json({ message: "Topic created successfully", topic: topicName });
    } catch (error) {
      console.error("Error creating topic:", error);
      res.status(500).json({ error: "Failed to create topic" });
    }
  });

  // Rename topic directory
  app.put("/api/admin/materials/:class/topics/:topic", express.json(), (req, res) => {
    const classNumber = req.params.class;
    const oldTopicName = req.params.topic;
    const { newTopicName } = req.body;

    if (!newTopicName) {
      return res.status(400).json({ error: "New topic name is required" });
    }

    const classPath = path.join(__dirname, "assets/materials", `Class - ${classNumber}`);
    const oldTopicPath = path.join(classPath, oldTopicName);
    const newTopicPath = path.join(classPath, newTopicName);

    try {
      if (!fs.existsSync(oldTopicPath)) {
        return res.status(404).json({ error: "Topic not found" });
      }

      if (fs.existsSync(newTopicPath)) {
        return res.status(400).json({ error: "New topic name already exists" });
      }

      fs.renameSync(oldTopicPath, newTopicPath);
      res.json({ message: "Topic renamed successfully", oldName: oldTopicName, newName: newTopicName });
    } catch (error) {
      console.error("Error renaming topic:", error);
      res.status(500).json({ error: "Failed to rename topic" });
    }
  });

  // Delete topic directory
  app.delete("/api/admin/materials/:class/topics/:topic", (req, res) => {
    const classNumber = req.params.class;
    const topicName = req.params.topic;
    const classPath = path.join(__dirname, "assets/materials", `Class - ${classNumber}`);
    const topicPath = path.join(classPath, topicName);

    try {
      if (!fs.existsSync(topicPath)) {
        return res.status(404).json({ error: "Topic not found" });
      }

      // Remove directory and all its contents
      fs.rmSync(topicPath, { recursive: true, force: true });
      res.json({ message: "Topic deleted successfully", topic: topicName });
    } catch (error) {
      console.error("Error deleting topic:", error);
      res.status(500).json({ error: "Failed to delete topic" });
    }
  });

  // Upload PDF to specific topic
  app.post("/api/admin/materials/:class/topics/:topic/upload", (req, res) => {
    const classNumber = req.params.class;
    const topicName = req.params.topic;
    const topicPath = path.join(__dirname, "assets/materials", `Class - ${classNumber}`, topicName);

    // Check if topic exists
    if (!fs.existsSync(topicPath)) {
      return res.status(404).json({ error: "Topic not found" });
    }

    // Set upload path for multer
    req.uploadPath = topicPath;

    upload.single('pdf')(req, res, (err) => {
      if (err) {
        console.error("Upload error:", err);
        return res.status(400).json({ error: err.message });
      }

      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      res.json({
        message: "File uploaded successfully",
        file: {
          name: req.file.filename,
          originalName: req.file.originalname,
          size: req.file.size,
          url: `/materials/Class - ${classNumber}/${encodeURIComponent(topicName)}/${encodeURIComponent(req.file.filename)}`
        }
      });
    });
  });

  // Get files in a specific topic
  app.get("/api/admin/materials/:class/topics/:topic/files", (req, res) => {
    const classNumber = req.params.class;
    const topicName = req.params.topic;
    const topicPath = path.join(__dirname, "assets/materials", `Class - ${classNumber}`, topicName);

    try {
      if (!fs.existsSync(topicPath)) {
        return res.status(404).json({ error: "Topic not found" });
      }

      const files = fs.readdirSync(topicPath)
        .filter(file => file.toLowerCase().endsWith('.pdf'))
        .map(file => {
          const filePath = path.join(topicPath, file);
          const stats = fs.statSync(filePath);
          return {
            name: file.replace('.pdf', ''),
            filename: file,
            size: stats.size,
            url: `/materials/Class - ${classNumber}/${encodeURIComponent(topicName)}/${encodeURIComponent(file)}`,
            createdAt: stats.birthtime,
            modifiedAt: stats.mtime
          };
        });

      res.json({ class: classNumber, topic: topicName, files });
    } catch (error) {
      console.error("Error reading files:", error);
      res.status(500).json({ error: "Failed to read files" });
    }
  });

  // Delete specific file from topic
  app.delete("/api/admin/materials/:class/topics/:topic/files/:filename", (req, res) => {
    const classNumber = req.params.class;
    const topicName = req.params.topic;
    const filename = req.params.filename;
    const filePath = path.join(__dirname, "assets/materials", `Class - ${classNumber}`, topicName, filename);

    try {
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: "File not found" });
      }

      fs.unlinkSync(filePath);
      res.json({ message: "File deleted successfully", filename });
    } catch (error) {
      console.error("Error deleting file:", error);
      res.status(500).json({ error: "Failed to delete file" });
    }
  });

  // ==================== INDEX MANAGEMENT APIs ====================

  // Get all index files
  app.get("/api/admin/index/files", (req, res) => {
    try {
      const indexPath = path.join(__dirname, "assets/materials/Index");
      
      if (!fs.existsSync(indexPath)) {
        fs.mkdirSync(indexPath, { recursive: true });
      }

      const files = fs.readdirSync(indexPath)
        .filter(file => file.toLowerCase().endsWith('.pdf'))
        .map(file => {
          const filePath = path.join(indexPath, file);
          const stats = fs.statSync(filePath);
          return {
            name: file.replace('.pdf', ''),
            filename: file,
            size: stats.size,
            url: `/materials/Index/${encodeURIComponent(file)}`,
            createdAt: stats.birthtime,
            modifiedAt: stats.mtime
          };
        })
        .sort((a, b) => a.filename.localeCompare(b.filename));

      res.json({ files });
    } catch (error) {
      console.error("Error reading index files:", error);
      res.status(500).json({ error: "Failed to read index files" });
    }
  });

  // Upload index file
  app.post("/api/admin/index/upload", (req, res) => {
    const indexPath = path.join(__dirname, "assets/materials/Index");

    // Ensure Index directory exists
    if (!fs.existsSync(indexPath)) {
      fs.mkdirSync(indexPath, { recursive: true });
    }

    // Set upload path for multer
    req.uploadPath = indexPath;

    upload.single('pdf')(req, res, (err) => {
      if (err) {
        console.error("Upload error:", err);
        return res.status(400).json({ error: err.message });
      }

      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      res.json({
        message: "Index file uploaded successfully",
        file: {
          name: req.file.filename,
          originalName: req.file.originalname,
          size: req.file.size,
          url: `/materials/Index/${encodeURIComponent(req.file.filename)}`
        }
      });
    });
  });

  // Delete index file
  app.delete("/api/admin/index/files/:filename", (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(__dirname, "assets/materials/Index", filename);

    try {
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: "File not found" });
      }

      fs.unlinkSync(filePath);
      res.json({ message: "Index file deleted successfully", filename });
    } catch (error) {
      console.error("Error deleting index file:", error);
      res.status(500).json({ error: "Failed to delete index file" });
    }
  });

  const bodyParser = require("body-parser");
  app.use(
    "/support",
    // ✅ MODIFY THESE LINES - Increase body parser limits
    bodyParser.json({ limit: "20mb" }),
    bodyParser.urlencoded({ limit: "20mb", extended: true }),
    supportMailer
  );

  app.use(
    "/contact",
    bodyParser.json({ limit: "20mb" }),
    bodyParser.urlencoded({ limit: "20mb", extended: true }),
    contactMailer
  );

  app.use(
    "/global-iq",
    // Set longer timeout for bulk email operations
    (req, res, next) => {
      req.setTimeout(300000); // 5 minutes
      res.setTimeout(300000); // 5 minutes
      next();
    },
    bodyParser.json({ limit: "20mb" }),
    bodyParser.urlencoded({ limit: "20mb", extended: true }),
    globalIQMailer
  );

  const isProd = process.env.NODE_ENV === "production";

  const server = new ApolloServer({
    schema,
    // ❌ Disable introspection + landing page in production
    introspection: !isProd,
    plugins: [
      isProd
        ? ApolloServerPluginLandingPageDisabled()
        : ApolloServerPluginLandingPageLocalDefault({ embed: true }),
    ],
    context: ({ req }) => {
      // Get token from Authorization header
      const token = req.headers.authorization?.replace('Bearer ', '');
      
      if (token) {
        try {
          const { verifyAdminToken } = require("./utils/auth");
          const user = verifyAdminToken(token);
          return { user };
        } catch (error) {
          // Token is invalid, but don't throw error here
          // Let individual resolvers handle authentication
          return { user: null };
        }
      }
      
      return { user: null };
    },
  });

  await server.start();
  server.applyMiddleware({
    app,
    path: "/graphql",
    bodyParserConfig: {
      limit: "60mb",
    },
  });

  const PORT = process.env.PORT || 4001;
  const server_instance = app.listen(PORT, () => {
    console.log(`Server ready at http://localhost:${PORT}/graphql`);
  });
  
  // Set timeout for long-running requests (5 minutes for bulk operations)
  server_instance.timeout = 300000; // 5 minutes in milliseconds
}

startServer();
