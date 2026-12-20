const isTest = process.env.NODE_ENV === "test";
const tokensString : string = ((isTest) ? process.env.TEST_ADMIN_TOKEN : process.env.ADMIN_TOKENS) ?? ""

export const config = {
    adminTokens: new Set(
        tokensString.split(",").map((t) => t.trim()).filter(Boolean)
    ),
};