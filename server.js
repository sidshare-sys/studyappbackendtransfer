const {
  ApolloServerPluginLandingPageLocalDefault,
} = require("apollo-server-core");
require("dotenv").config();
const { ApolloServer } = require("apollo-server-express");
const express = require("express");
const schema = require("./graphql/schema");
const cors = require("cors");
require("./graphql/models");

async function startServer() {
  const app = express();
  app.use(cors());
  app.get("/test", (req, res) => {
    res.json({ message: "Test endpoint working! test 2" });
  });

  const server = new ApolloServer({
    schema,
    introspection: true,
    plugins: [
      ApolloServerPluginLandingPageLocalDefault({ embed: true }), // 👈 this adds the>
    ],
  });

  await server.start();
  server.applyMiddleware({ app, path: "/graphql" });
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server ready at http://localhost:${PORT}/graphql`);
  });
}

startServer();
