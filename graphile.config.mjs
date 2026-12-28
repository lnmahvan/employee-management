
import "dotenv/config";

import { PostGraphileAmberPreset } from "postgraphile/presets/amber";
import { makePgService } from "postgraphile/adaptors/pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("Thiếu biến môi trường DATABASE_URL");
}

const preset = {
  extends: [PostGraphileAmberPreset],

  pgServices: [
    makePgService({
      connectionString,
      schemas: ["public"],
    }),
  ],

  grafserv: {
    host: "127.0.0.1",
    port: 5678,
    graphiql: true,
    watch: true,
  },
};

export default preset;
