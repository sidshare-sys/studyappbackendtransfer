const {
  ApolloServerPluginLandingPageLocalDefault,
} = require("apollo-server-core");
require("dotenv").config();
const { ApolloServer } = require("apollo-server-express");
const express = require("express");
const schema = require("./graphql/schema");
const cors = require("cors");
const bodyParser = require("body-parser");
require("./graphql/models");

const supportMailer = require("./mailer/supportMailer");

async function startServer() {
  const app = express();
  app.use(cors());
  app.use(bodyParser.json());
  app.use(bodyParser.urlencoded({ extended: true }));
  app.use("/assets", express.static("assets"));
  app.use("/support", supportMailer);
  app.get("/test", (req, res) => {
    res.json({ message: "Test endpoint test 2" });
  });

  const server = new ApolloServer({
    schema,
    introspection: true,
    plugins: [ApolloServerPluginLandingPageLocalDefault({ embed: true })],
  });

  await server.start();
  server.applyMiddleware({ app, path: "/graphql" });
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server ready at http://localhost:${PORT}/graphql`);
  });
}

startServer();
