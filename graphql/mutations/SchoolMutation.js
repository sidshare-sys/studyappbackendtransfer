const { GraphQLInt, GraphQLString, GraphQLBoolean } = require("graphql");
const { School, Zone } = require("../models");
const SchoolType = require("../types/SchoolType");

const AddSchool = {
  type: SchoolType,
  args: {
    zoneId: { type: GraphQLInt },
    name: { type: GraphQLString },
    description: { type: GraphQLString },
    isActive: { type: GraphQLBoolean },
  },
  async resolve(_, { zoneId, name, description, isActive }) {
    if (!zoneId) throw new Error("zoneId is required");
    if (!name) throw new Error("name is required");
    const zone = await Zone.findByPk(zoneId);
    if (!zone) throw new Error("Zone not found");
    const school = await School.create({
      zoneId,
      name,
      description,
      isActive: typeof isActive === "boolean" ? isActive : true,
    });
    return school;
  },
};

const UpdateSchool = {
  type: SchoolType,
  args: {
    id: { type: GraphQLInt },
    name: { type: GraphQLString },
    description: { type: GraphQLString },
    isActive: { type: GraphQLBoolean },
  },
  async resolve(_, { id, name, description, isActive }) {
    const school = await School.findByPk(id);
    if (!school) throw new Error("School not found");
    if (name !== undefined) school.name = name;
    if (description !== undefined) school.description = description;
    if (isActive !== undefined) school.isActive = isActive;
    await school.save();
    return school;
  },
};

const DeleteSchool = {
  type: GraphQLString,
  args: { id: { type: GraphQLInt } },
  async resolve(_, { id }) {
    const school = await School.findByPk(id);
    if (!school) throw new Error("School not found");
    await school.destroy();
    return "School deleted successfully";
  },
};

module.exports = { AddSchool, UpdateSchool, DeleteSchool };
