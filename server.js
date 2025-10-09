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
              url: `/materials/Class - ${classNumber}/${item}/${file}`,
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
                url: `/materials/Class - ${classNumber}/${item}`,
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
          url: `/materials/Index/${file}`,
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
  app.listen(PORT, () => {
    console.log(`Server ready at http://localhost:${PORT}/graphql`);
  });
}

startServer();
