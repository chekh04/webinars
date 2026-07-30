export default {
  routes: [
    {
      method: "POST",
      path: "/translation-backfill",
      handler: "translation-backfill.backfill",
      config: {
        auth: false,
      },
    },
  ],
};
