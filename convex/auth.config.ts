export default {
  providers: [
    {
      // CONVEX_SITE_URL is set automatically per deployment by Convex.
      domain: process.env.CONVEX_SITE_URL,
      applicationID: "convex",
    },
  ],
};
