const { GraphQLInt, GraphQLString, GraphQLBoolean } = require("graphql");
const { Zone, Country } = require("../models");
const ZoneType = require("../types/ZoneType");

const AddZone = {
  type: ZoneType,
  args: {
    countryId: { type: GraphQLInt },
    countryName: { type: GraphQLString },
    zoneNumber: { type: GraphQLInt },
    name: { type: GraphQLString },
    description: { type: GraphQLString },
    isActive: { type: GraphQLBoolean },
  },
  async resolve(_, { countryId, countryName, zoneNumber, name, description, isActive }) {
    const resolvedCountryId = countryId || (await (async () => {
      if (!countryName) return null;
      const c = await Country.findOne({ where: { name: countryName } });
      return c ? c.id : null;
    })());

    if (!resolvedCountryId) throw new Error("countryId or valid countryName is required");
    if (zoneNumber == null) throw new Error("zoneNumber is required");
    if (!name) throw new Error("name is required");

    const dup = await Zone.findOne({ where: { countryId: resolvedCountryId, zoneNumber } });
    if (dup) throw new Error("Zone with same number already exists for this country");

    const zone = await Zone.create({
      countryId: resolvedCountryId,
      zoneNumber,
      name,
      description,
      isActive: typeof isActive === "boolean" ? isActive : true,
    });
    return zone;
  },
};

const UpdateZone = {
  type: ZoneType,
  args: {
    id: { type: GraphQLInt },
    zoneNumber: { type: GraphQLInt },
    name: { type: GraphQLString },
    description: { type: GraphQLString },
    isActive: { type: GraphQLBoolean },
  },
  async resolve(_, { id, zoneNumber, name, description, isActive }) {
    const zone = await Zone.findByPk(id);
    if (!zone) throw new Error("Zone not found");

    if (zoneNumber != null && zoneNumber !== zone.zoneNumber) {
      const dup = await Zone.findOne({ where: { countryId: zone.countryId, zoneNumber } });
      if (dup) throw new Error("Zone number already in use for this country");
      zone.zoneNumber = zoneNumber;
    }
    if (name !== undefined) zone.name = name;
    if (description !== undefined) zone.description = description;
    if (isActive !== undefined) zone.isActive = isActive;
    await zone.save();
    return zone;
  },
};

const DeleteZone = {
  type: GraphQLString,
  args: { id: { type: GraphQLInt } },
  async resolve(_, { id }) {
    const zone = await Zone.findByPk(id);
    if (!zone) throw new Error("Zone not found");
    await zone.destroy();
    return "Zone deleted successfully";
  },
};

module.exports = { AddZone, UpdateZone, DeleteZone };
