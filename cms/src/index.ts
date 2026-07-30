import type { Core } from "@strapi/strapi";
import { autoTranslateMiddleware } from "./utils/auto-translate";

export default {
  register({ strapi }: { strapi: Core.Strapi }) {
    strapi.documents.use(autoTranslateMiddleware(strapi));
  },

  bootstrap(/* { strapi } */) {},
};
