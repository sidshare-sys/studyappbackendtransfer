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

async function startServer() {
  const app = express();
  app.use(cors());
  app.use("/assets", express.static("assets"));

  app.get("/test", (req, res) => {
    res.json({ message: "Test endpoint for development environment" });
  });

  const bodyParser = require("body-parser");
  app.use(
    "/support",
    bodyParser.json(),
    bodyParser.urlencoded({ extended: true }),
    supportMailer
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
  server.applyMiddleware({ app, path: "/graphql" });

  const PORT = process.env.PORT || 4001;
  app.listen(PORT, () => {
    console.log(`Server ready at http://localhost:${PORT}/graphql`);
  });
}

startServer();
