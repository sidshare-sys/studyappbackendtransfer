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

async function startServer() {
  const app = express();
  app.use(cors());
  
  app.use("/assets", express.static("assets"));

  app.get("/test", (req, res) => {
    res.json({ message: "Test Working" });
  });

  app.get("/appfunction", (req, res) => {
    res.status(200).json({ isIOSNew: true });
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
